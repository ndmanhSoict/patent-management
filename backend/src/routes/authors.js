const express = require('express');
const router  = express.Router();

const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/roleCheck');
const ctrl = require('../controllers/authorController');

router.get('/',              requireAuth,                                ctrl.listAuthors);
router.get('/:id',           requireAuth,                                ctrl.getAuthor);
router.get('/:id/patents',   requireAuth,                                ctrl.getAuthorPatents);
router.post('/',             requireAuth, requireRole('admin', 'staff'), ctrl.createAuthor);
router.put('/:id',           requireAuth, requireRole('admin', 'staff'), ctrl.updateAuthor);
router.delete('/:id',        requireAuth, requireRole('admin'),          ctrl.deleteAuthor);

module.exports = router;
