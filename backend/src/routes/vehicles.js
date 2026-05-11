const express = require('express');
const router = express.Router();
const { 
  getAll, getById, create, update, remove, transfer, getTransferRecords,
  getShowroomVehicles, addToShowroom, removeFromShowroom
} = require('../controllers/vehicleController');
const { auth, checkRole } = require('../middleware/auth');

router.get('/', auth, getAll);
router.get('/:id', auth, getById);
router.post('/', auth, checkRole('admin'), create);
router.put('/:id', auth, update);
router.delete('/:id', auth, checkRole('admin'), remove);

router.post('/transfer', auth, transfer);
router.get('/transfer/records', auth, getTransferRecords);

router.get('/showroom/list', auth, getShowroomVehicles);
router.post('/showroom/add', auth, addToShowroom);
router.post('/showroom/remove/:vehicleId', auth, removeFromShowroom);

module.exports = router;
