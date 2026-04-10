const Joi      = require('joi');
const User     = require('../models/User');
const AuditLog = require('../models/AuditLog');

// ── Validation ────────────────────────────────────────────────────────────────

const updateSchema = Joi.object({
  full_name: Joi.string().trim().min(2).max(255).optional(),
  role:      Joi.string().valid('admin', 'staff', 'user').optional(),
  is_active: Joi.boolean().optional(),
});

const listSchema = Joi.object({
  page:   Joi.number().integer().min(1).default(1),
  limit:  Joi.number().integer().min(1).max(100).default(20),
  role:   Joi.string().valid('admin', 'staff', 'user').optional(),
  search: Joi.string().allow('').optional(),
});

// ── UC11: List users (admin) ──────────────────────────────────────────────────

async function listUsers(req, res) {
  const { error, value } = listSchema.validate(req.query, { convert: true });
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const { users, total } = await User.findAll(value);
  const totalPages = Math.ceil(total / value.limit);
  return res.json({
    success: true,
    data: { users, pagination: { page: value.page, limit: value.limit, total, totalPages } },
  });
}

// ── UC11: Get single user ──────────────────────────────────────────────────────

async function getUser(req, res) {
  const id   = parseInt(req.params.id, 10);
  const user = await User.findById(id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  return res.json({ success: true, data: User.sanitize(user) });
}

// ── UC11: Update user (role, full_name, is_active) ────────────────────────────

async function updateUser(req, res) {
  const id = parseInt(req.params.id, 10);
  const { error, value } = updateSchema.validate(req.body);
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  // Prevent admin from demoting themselves
  if (id === req.user.id && value.role && value.role !== 'admin') {
    return res.status(400).json({ success: false, message: 'Cannot change your own role' });
  }

  await User.updateById(id, value);

  const updated = await User.findById(id);
  await AuditLog.log({
    userId: req.user.id, action: 'UPDATE', resourceType: 'user', resourceId: id,
    oldData: User.sanitize(user), newData: User.sanitize(updated),
    ipAddress: req.ip, userAgent: req.headers['user-agent'],
  });

  return res.json({ success: true, data: User.sanitize(updated) });
}

// ── UC11: Lock / unlock user ──────────────────────────────────────────────────

async function setLock(req, res) {
  const id   = parseInt(req.params.id, 10);
  const lock = req.body.locked === true || req.body.locked === 'true';

  if (id === req.user.id) {
    return res.status(400).json({ success: false, message: 'Cannot lock your own account' });
  }

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  await User.setLock(id, lock);

  await AuditLog.log({
    userId: req.user.id,
    action: lock ? 'LOCK' : 'UNLOCK',
    resourceType: 'user', resourceId: id,
    ipAddress: req.ip, userAgent: req.headers['user-agent'],
  });

  return res.json({ success: true, message: lock ? 'User locked' : 'User unlocked' });
}

// ── UC11: Soft-delete user ────────────────────────────────────────────────────

async function deleteUser(req, res) {
  const id = parseInt(req.params.id, 10);
  if (id === req.user.id) {
    return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
  }

  const user = await User.findById(id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  await User.softDelete(id);
  await AuditLog.log({
    userId: req.user.id, action: 'DELETE', resourceType: 'user', resourceId: id,
    oldData: User.sanitize(user), ipAddress: req.ip, userAgent: req.headers['user-agent'],
  });

  return res.json({ success: true, message: 'User deleted' });
}

// ── Audit log (admin) ─────────────────────────────────────────────────────────

async function getAuditLogs(req, res) {
  const schema = Joi.object({
    page:          Joi.number().integer().min(1).default(1),
    limit:         Joi.number().integer().min(1).max(100).default(50),
    userId:        Joi.number().integer().optional(),
    action:        Joi.string().optional(),
    resourceType:  Joi.string().optional(),
  });
  const { error, value } = schema.validate(req.query, { convert: true });
  if (error) return res.status(400).json({ success: false, message: error.details[0].message });

  const { logs, total } = await AuditLog.findAll(value);
  return res.json({
    success: true,
    data: { logs, pagination: { page: value.page, limit: value.limit, total } },
  });
}

module.exports = { listUsers, getUser, updateUser, setLock, deleteUser, getAuditLogs };
