const express = require('express');
const router  = express.Router();

const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');
const ctrl = require('../controllers/userController');

// All user management routes require admin
router.get('/',            requireAuth, requireRole('admin'), ctrl.listUsers);
router.get('/audit-logs',  requireAuth, requireRole('admin'), ctrl.getAuditLogs);
router.get('/:id',         requireAuth, requireRole('admin'), ctrl.getUser);
router.put('/:id',         requireAuth, requireRole('admin'), ctrl.updateUser);
router.patch('/:id/lock',  requireAuth, requireRole('admin'), ctrl.setLock);
router.delete('/:id',      requireAuth, requireRole('admin'), ctrl.deleteUser);

module.exports = router;
