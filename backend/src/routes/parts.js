const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, remove, stockIn, stockOut, getLowStock, getUsageRecords } = require('../controllers/partsController');
const { auth } = require('../middleware/auth');

router.get('/', auth, getAll);
router.get('/:id', auth, getById);
router.post('/', auth, create);
router.put('/:id', auth, update);
router.delete('/:id', auth, remove);

router.post('/stock-in', auth, stockIn);
router.post('/stock-out', auth, stockOut);
router.get('/low-stock/list', auth, getLowStock);
router.get('/usage-records/list', auth, getUsageRecords);

module.exports = router;
