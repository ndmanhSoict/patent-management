const Joi        = require('joi');
const User       = require('../models/User');
const AuditLog   = require('../models/AuditLog');
const { generateAccessToken, generateRefreshToken, generateResetToken, verifyResetToken } = require('../middleware/auth');
const { sendPasswordResetEmail } = require('../utils/email');
const jwt        = require('jsonwebtoken');

// ── Validation schemas ─────────────────────────────────────────────────────────

const registerSchema = Joi.object({
  email:     Joi.string().email().max(255).required(),
  password:  Joi.string().min(8).max(100)
               .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
               .message('Password must contain uppercase, lowercase and a digit')
               .required(),
  full_name: Joi.string().trim().min(2).max(255).required(),
});

const loginSchema = Joi.object({
  email:    Joi.string().email().required(),
  password: Joi.string().required(),
});

const forgotSchema = Joi.object({
  email: Joi.string().email().required(),
});

const resetSchema = Joi.object({
  token:    Joi.string().required(),
  password: Joi.string().min(8).max(100)
              .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
              .message('Password must contain uppercase, lowercase and a digit')
              .required(),
});

const changePasswordSchema = Joi.object({
  current_password: Joi.string().required(),
  new_password:     Joi.string().min(8).max(100)
                      .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
                      .message('Password must contain uppercase, lowercase and a digit')
                      .required(),
});

// ── Cookie helpers ─────────────────────────────────────────────────────────────

const REFRESH_COOKIE = 'refreshToken';

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge:   7 * 24 * 60 * 60 * 1000, // 7 days ms
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE, { httpOnly: true, sameSite: 'strict' });
}

// ── UC01: Register ──────────────────────────────────────────────────────────────

async function register(req, res) {
  const { error, value } = registerSchema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const existing = await User.findByEmail(value.email);
  if (existing) return res.status(409).json({ success: false, message: 'Email already in use' });

  const id   = await User.create(value);
  const user = await User.findById(id);
  return res.status(201).json({ success: true, data: User.sanitize(user) });
}

// ── UC02: Login ────────────────────────────────────────────────────────────────

async function login(req, res) {
  const { error, value } = loginSchema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const user = await User.findByEmail(value.email);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }

  // Check if account is locked
  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    const minutes = Math.ceil((new Date(user.locked_until) - Date.now()) / 60000);
    await AuditLog.log({
      userId: user.id, action: 'LOGIN_FAILED', resourceType: 'user', resourceId: user.id,
      ipAddress: req.ip, userAgent: req.headers['user-agent'],
    });
    return res.status(423).json({
      success: false,
      message: `Account locked. Try again in ${minutes} minute(s).`,
    });
  }

  if (!user.is_active) {
    return res.status(403).json({ success: false, message: 'Account is deactivated' });
  }

  const valid = await User.verifyPassword(value.password, user.password_hash);
  if (!valid) {
    await User.incrementFailedLogins(user.id);
    await AuditLog.log({
      userId: user.id, action: 'LOGIN_FAILED', resourceType: 'user', resourceId: user.id,
      ipAddress: req.ip, userAgent: req.headers['user-agent'],
    });
    // Re-read to get current attempt count
    const fresh = await User.findById(user.id);
    const remaining = Math.max(0, 5 - (fresh ? fresh.failed_login_attempts : 5));
    return res.status(401).json({
      success: false,
      message: remaining > 0
        ? `Invalid credentials. ${remaining} attempt(s) remaining.`
        : 'Account locked due to too many failed attempts.',
    });
  }

  await User.resetLoginAttempts(user.id);

  const tokenPayload = { id: user.id, role: user.role };
  const accessToken  = generateAccessToken(tokenPayload);
  const refreshToken = generateRefreshToken(tokenPayload);
  setRefreshCookie(res, refreshToken);

  await AuditLog.log({
    userId: user.id, action: 'LOGIN', resourceType: 'user', resourceId: user.id,
    ipAddress: req.ip, userAgent: req.headers['user-agent'],
  });

  return res.json({
    success: true,
    data: { access_token: accessToken, user: User.sanitize(user) },
  });
}

// ── Refresh token ──────────────────────────────────────────────────────────────

async function refresh(req, res) {
  const token = req.cookies[REFRESH_COOKIE];
  if (!token) return res.status(401).json({ success: false, message: 'No refresh token' });

  try {
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user    = await User.findById(payload.id);
    if (!user || !user.is_active) {
      return res.status(401).json({ success: false, message: 'User not found or inactive' });
    }
    const accessToken = generateAccessToken({ id: user.id, role: user.role });
    return res.json({ success: true, data: { access_token: accessToken } });
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
}

// ── Logout ─────────────────────────────────────────────────────────────────────

async function logout(req, res) {
  if (req.user) {
    await AuditLog.log({
      userId: req.user.id, action: 'LOGOUT', resourceType: 'user', resourceId: req.user.id,
      ipAddress: req.ip, userAgent: req.headers['user-agent'],
    });
  }
  clearRefreshCookie(res);
  return res.json({ success: true, message: 'Logged out' });
}

// ── Get current user ───────────────────────────────────────────────────────────

async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  return res.json({ success: true, data: User.sanitize(user) });
}

// ── UC03: Forgot password ──────────────────────────────────────────────────────

async function forgotPassword(req, res) {
  const { error, value } = forgotSchema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  // Always return 200 to avoid email enumeration
  const user = await User.findByEmail(value.email);
  if (user && user.is_active) {
    try {
      const token = generateResetToken({ id: user.id });
      await sendPasswordResetEmail(user.email, token);
    } catch (err) {
      console.error('[forgotPassword] email error:', err.message);
    }
  }
  return res.json({ success: true, message: 'If that email exists, a reset link has been sent.' });
}

// ── UC03: Reset password ───────────────────────────────────────────────────────

async function resetPassword(req, res) {
  const { error, value } = resetSchema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  let payload;
  try {
    payload = verifyResetToken(value.token);
  } catch {
    return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
  }

  const user = await User.findById(payload.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  await User.updatePassword(user.id, value.password);
  return res.json({ success: true, message: 'Password reset successfully' });
}

// ── UC03: Change password (authenticated) ─────────────────────────────────────

async function changePassword(req, res) {
  const { error, value } = changePasswordSchema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  const valid = await User.verifyPassword(value.current_password, user.password_hash);
  if (!valid) return res.status(400).json({ success: false, message: 'Current password is incorrect' });

  await User.updatePassword(user.id, value.new_password);
  clearRefreshCookie(res); // force re-login
  return res.json({ success: true, message: 'Password changed. Please log in again.' });
}

module.exports = { register, login, logout, refresh, me, forgotPassword, resetPassword, changePassword };
