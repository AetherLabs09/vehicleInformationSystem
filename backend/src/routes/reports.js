const express = require('express');
const router = express.Router();
const {
  getSalesSummary,
  getSalesByModel,
  getSalesByConsultant,
  getInventorySummary,
  getMonthlyRevenue,
  getMaintenanceRevenue,
  getCustomerStats
} = require('../controllers/reportController');
const { auth } = require('../middleware/auth');

router.get('/sales-summary', auth, getSalesSummary);
router.get('/sales-by-model', auth, getSalesByModel);
router.get('/sales-by-consultant', auth, getSalesByConsultant);
router.get('/inventory-summary', auth, getInventorySummary);
router.get('/monthly-revenue', auth, getMonthlyRevenue);
router.get('/maintenance-revenue', auth, getMaintenanceRevenue);
router.get('/customer-stats', auth, getCustomerStats);

module.exports = router;
