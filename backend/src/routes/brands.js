const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, remove, getSeries, createSeries, getModels, createModel } = require('../controllers/brandController');
const { auth, checkRole } = require('../middleware/auth');

router.get('/', auth, getAll);
router.get('/:id', auth, getById);
router.post('/', auth, checkRole('admin'), create);
router.put('/:id', auth, checkRole('admin'), update);
router.delete('/:id', auth, checkRole('admin'), remove);

router.get('/:brandId/series', auth, getSeries);
router.post('/:brandId/series', auth, checkRole('admin'), createSeries);

router.get('/series/:seriesId/models', auth, getModels);
router.post('/series/:seriesId/models', auth, checkRole('admin'), createModel);

module.exports = router;
