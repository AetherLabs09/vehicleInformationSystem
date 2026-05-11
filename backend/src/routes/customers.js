const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, remove, getFollowRecords, addFollowRecord } = require('../controllers/customerController');
const { auth } = require('../middleware/auth');

router.get('/', auth, getAll);
router.get('/:id', auth, getById);
router.post('/', auth, create);
router.put('/:id', auth, update);
router.delete('/:id', auth, remove);

router.get('/:customerId/follow-records', auth, getFollowRecords);
router.post('/:customerId/follow-records', auth, addFollowRecord);

module.exports = router;
