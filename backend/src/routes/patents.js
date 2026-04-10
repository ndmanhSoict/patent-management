const express = require('express');
const router  = express.Router();

const { requireAuth }  = require('../middleware/auth');
const { requireRole }  = require('../middleware/roleCheck');
const { uploadMultiple } = require('../middleware/upload');
const ctrl = require('../controllers/patentController');

// Public read (search / list / detail)  — require auth for all
router.get('/search',     requireAuth, ctrl.searchPatents);
router.get('/pdf',        requireAuth, ctrl.exportListPDF);      // must be before /:id
router.get('/',           requireAuth, ctrl.listPatents);
router.get('/:id',        requireAuth, ctrl.getPatent);
router.get('/:id/pdf',    requireAuth, ctrl.exportSinglePDF);

// Mutations — staff or admin
router.post('/',          requireAuth, requireRole('admin', 'staff'), ctrl.createPatent);
router.put('/:id',        requireAuth, requireRole('admin', 'staff'), ctrl.updatePatent);

// Admin only
router.delete('/:id',     requireAuth, requireRole('admin'),           ctrl.deletePatent);

// Images — UC12
router.post(
  '/:id/images',
  requireAuth, requireRole('admin', 'staff'),
  ...uploadMultiple('images', 10),
  ctrl.uploadImage
);
router.delete(
  '/:id/images/:imageId',
  requireAuth, requireRole('admin', 'staff'),
  ctrl.deleteImage
);

module.exports = router;
