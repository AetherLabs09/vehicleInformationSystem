const { db } = require('../database');

const getSalesSummary = (req, res) => {
  const { start_date, end_date } = req.query;

  let dateFilter = '';
  const params = [];

  if (start_date && end_date) {
    dateFilter = ' AND DATE(created_at) BETWEEN ? AND ?';
    params.push(start_date, end_date);
  }

  const totalSales = db.prepare(`
    SELECT COUNT(*) as count, COALESCE(SUM(final_price), 0) as total_amount
    FROM sales_orders WHERE status = 'completed' ${dateFilter}
  `).get(...params);

  const salesByPaymentType = db.prepare(`
    SELECT payment_type, COUNT(*) as count, SUM(final_price) as total_amount
    FROM sales_orders WHERE status = 'completed' ${dateFilter}
    GROUP BY payment_type
  `).all(...params);

  res.json({ totalSales, salesByPaymentType });
};

const getSalesByModel = (req, res) => {
  const { start_date, end_date, limit = 10 } = req.query;

  let dateFilter = '';
  const params = [];

  if (start_date && end_date) {
    dateFilter = ' AND DATE(so.created_at) BETWEEN ? AND ?';
    params.push(start_date, end_date);
  }

  const sales = db.prepare(`
    SELECT cm.name as model_name, cs.name as series_name, b.name as brand_name, COUNT(*) as sales_count, SUM(so.final_price) as total_amount
    FROM sales_orders so
    LEFT JOIN vehicles v ON so.vehicle_id = v.id
    LEFT JOIN car_models cm ON v.model_id = cm.id
    LEFT JOIN car_series cs ON cm.series_id = cs.id
    LEFT JOIN brands b ON cs.brand_id = b.id
    WHERE so.status = 'completed' ${dateFilter}
    GROUP BY cm.id
    ORDER BY sales_count DESC
    LIMIT ?
  `).all(...params, parseInt(limit));

  res.json(sales);
};

const getSalesByConsultant = (req, res) => {
  const { start_date, end_date } = req.query;

  let dateFilter = '';
  const params = [];

  if (start_date && end_date) {
    dateFilter = ' AND DATE(so.created_at) BETWEEN ? AND ?';
    params.push(start_date, end_date);
  }

  const sales = db.prepare(`
    SELECT u.id, u.real_name, u.department, COUNT(*) as sales_count, COALESCE(SUM(so.final_price), 0) as total_amount
    FROM sales_orders so
    LEFT JOIN users u ON so.sales_id = u.id
    WHERE so.status = 'completed' ${dateFilter}
    GROUP BY u.id
    ORDER BY total_amount DESC
  `).all(...params);

  res.json(sales);
};

const getInventorySummary = (req, res) => {
  const summary = db.prepare(`
    SELECT status, COUNT(*) as count
    FROM vehicles
    GROUP BY status
  `).all();

  const byBrand = db.prepare(`
    SELECT b.name as brand_name, COUNT(*) as count
    FROM vehicles v
    LEFT JOIN car_models cm ON v.model_id = cm.id
    LEFT JOIN car_series cs ON cm.series_id = cs.id
    LEFT JOIN brands b ON cs.brand_id = b.id
    WHERE v.status != 'sold'
    GROUP BY b.id
  `).all();

  res.json({ summary, byBrand });
};

const getMonthlyRevenue = (req, res) => {
  const { year = new Date().getFullYear() } = req.query;

  const revenue = db.prepare(`
    SELECT strftime('%m', created_at) as month, COUNT(*) as sales_count, SUM(final_price) as revenue
    FROM sales_orders
    WHERE status = 'completed' AND strftime('%Y', created_at) = ?
    GROUP BY strftime('%m', created_at)
    ORDER BY month
  `).all(year.toString());

  res.json(revenue);
};

const getMaintenanceRevenue = (req, res) => {
  const { start_date, end_date } = req.query;

  let dateFilter = '';
  const params = [];

  if (start_date && end_date) {
    dateFilter = ' AND DATE(created_at) BETWEEN ? AND ?';
    params.push(start_date, end_date);
  }

  const revenue = db.prepare(`
    SELECT type, COUNT(*) as count, SUM(cost) as total_cost
    FROM maintenance_records
    WHERE status = 'completed' ${dateFilter}
    GROUP BY type
  `).all(...params);

  res.json(revenue);
};

const getCustomerStats = (req, res) => {
  const stats = db.prepare(`
    SELECT customer_type, COUNT(*) as count
    FROM customers
    GROUP BY customer_type
  `).all();

  const sourceStats = db.prepare(`
    SELECT source, COUNT(*) as count
    FROM customers
    WHERE source IS NOT NULL AND source != ''
    GROUP BY source
  `).all();

  res.json({ stats, sourceStats });
};

module.exports = {
  getSalesSummary,
  getSalesByModel,
  getSalesByConsultant,
  getInventorySummary,
  getMonthlyRevenue,
  getMaintenanceRevenue,
  getCustomerStats
};
