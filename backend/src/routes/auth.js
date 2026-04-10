const express   = require('express');
const rateLimit = require('express-rate-limit');
const router    = express.Router();

const { requireAuth } = require('../middleware/auth');
const ctrl = require('../controllers/authController');

// Strict rate limit on auth endpoints (login / register / forgot)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.' },
});

// Public
router.post('/register',       authLimiter, ctrl.register);
router.post('/login',          authLimiter, ctrl.login);
router.post('/forgot-password', authLimiter, ctrl.forgotPassword);
router.post('/reset-password',  authLimiter, ctrl.resetPassword);
router.post('/refresh',         ctrl.refresh);

// Protected
router.post('/logout',          requireAuth, ctrl.logout);
router.get('/me',               requireAuth, ctrl.me);
router.put('/change-password',  requireAuth, ctrl.changePassword);

module.exports = router;
