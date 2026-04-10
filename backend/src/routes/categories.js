const express = require('express');
const router  = express.Router();

const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');
const ctrl = require('../controllers/categoryController');

router.get('/',     requireAuth,                           ctrl.listCategories);
router.get('/:id',  requireAuth,                           ctrl.getCategory);
router.post('/',    requireAuth, requireRole('admin'),     ctrl.createCategory);
router.put('/:id',  requireAuth, requireRole('admin'),     ctrl.updateCategory);
router.delete('/:id', requireAuth, requireRole('admin'),   ctrl.deleteCategory);

module.exports = router;
