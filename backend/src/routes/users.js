const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, remove, resetPassword } = require('../controllers/userController');
const { auth, checkRole } = require('../middleware/auth');

router.get('/', auth, checkRole('admin'), getAll);
router.get('/:id', auth, getById);
router.post('/', auth, checkRole('admin'), create);
router.put('/:id', auth, checkRole('admin'), update);
router.delete('/:id', auth, checkRole('admin'), remove);
router.post('/:id/reset-password', auth, checkRole('admin'), resetPassword);

module.exports = router;
