const express = require('express');
const router = express.Router();
const {
  getOperationLogs,
  getDepartments,
  getRoles,
  getVehicleStatuses,
  getCustomerTypes,
  getCustomerStatuses,
  getOrderStatuses,
  getMaintenanceTypes,
  getPartCategories
} = require('../controllers/settingController');
const { auth, checkRole } = require('../middleware/auth');

router.get('/operation-logs', auth, checkRole('admin'), getOperationLogs);
router.get('/departments', auth, getDepartments);
router.get('/roles', auth, getRoles);
router.get('/vehicle-statuses', auth, getVehicleStatuses);
router.get('/customer-types', auth, getCustomerTypes);
router.get('/customer-statuses', auth, getCustomerStatuses);
router.get('/order-statuses', auth, getOrderStatuses);
router.get('/maintenance-types', auth, getMaintenanceTypes);
router.get('/part-categories', auth, getPartCategories);

module.exports = router;
