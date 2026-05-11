const { db } = require('../database');
const { v4: uuidv4 } = require('uuid');

const getAll = (req, res) => {
  const { page = 1, pageSize = 10, keyword, status, sales_id } = req.query;
  const offset = (page - 1) * pageSize;

  let sql = `
    SELECT so.*, c.name as customer_name, c.phone as customer_phone, v.vin, cm.name as model_name, u.real_name as sales_name
    FROM sales_orders so
    LEFT JOIN customers c ON so.customer_id = c.id
    LEFT JOIN vehicles v ON so.vehicle_id = v.id
    LEFT JOIN car_models cm ON v.model_id = cm.id
    LEFT JOIN users u ON so.sales_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (keyword) {
    sql += ' AND (so.order_no LIKE ? OR c.name LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }

  if (status) {
    sql += ' AND so.status = ?';
    params.push(status);
  }

  if (sales_id) {
    sql += ' AND so.sales_id = ?';
    params.push(sales_id);
  }

  const countSql = sql.replace('SELECT so.*, c.name as customer_name, c.phone as customer_phone, v.vin, cm.name as model_name, u.real_name as sales_name', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  sql += ' ORDER BY so.created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), offset);

  const orders = db.prepare(sql).all(...params);
  res.json({ list: orders, total, page: parseInt(page), pageSize: parseInt(pageSize) });
};

const getById = (req, res) => {
  const order = db.prepare(`
    SELECT so.*, c.name as customer_name, c.phone as customer_phone, c.id_card, c.address, v.vin, v.color, cm.name as model_name, cs.name as series_name, b.name as brand_name, u.real_name as sales_name
    FROM sales_orders so
    LEFT JOIN customers c ON so.customer_id = c.id
    LEFT JOIN vehicles v ON so.vehicle_id = v.id
    LEFT JOIN car_models cm ON v.model_id = cm.id
    LEFT JOIN car_series cs ON cm.series_id = cs.id
    LEFT JOIN brands b ON cs.brand_id = b.id
    LEFT JOIN users u ON so.sales_id = u.id
    WHERE so.id = ?
  `).get(req.params.id);

  if (!order) {
    return res.status(404).json({ message: '订单不存在' });
  }
  res.json(order);
};

const create = (req, res) => {
  const { vehicle_id, customer_id, sale_price, discount, final_price, payment_type, down_payment, loan_amount, loan_period, remark } = req.body;

  const orderNo = 'SO' + Date.now() + uuidv4().substring(0, 4).toUpperCase();

  const vehicle = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(vehicle_id);
  if (!vehicle) {
    return res.status(404).json({ message: '车辆不存在' });
  }

  if (vehicle.status === 'sold') {
    return res.status(400).json({ message: '该车辆已售出' });
  }

  const result = db.prepare(`
    INSERT INTO sales_orders (order_no, vehicle_id, customer_id, sales_id, sale_price, discount, final_price, payment_type, down_payment, loan_amount, loan_period, remark)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(orderNo, vehicle_id, customer_id, req.user.id, sale_price, discount, final_price, payment_type, down_payment, loan_amount, loan_period, remark);

  res.status(201).json({ id: result.lastInsertRowid, order_no: orderNo, message: '创建成功' });
};

const update = (req, res) => {
  const { sale_price, discount, final_price, payment_type, down_payment, loan_amount, loan_period, status, remark } = req.body;

  if (status === 'completed') {
    const order = db.prepare('SELECT vehicle_id FROM sales_orders WHERE id = ?').get(req.params.id);
    db.prepare("UPDATE vehicles SET status = 'sold', updated_at = CURRENT_TIMESTAMP WHERE id = ?")
      .run(order.vehicle_id);
    
    db.prepare("UPDATE customers SET status = 'purchased', customer_type = 'purchased', updated_at = CURRENT_TIMESTAMP WHERE id = (SELECT customer_id FROM sales_orders WHERE id = ?)")
      .run(req.params.id);
  }

  db.prepare(`
    UPDATE sales_orders SET sale_price = ?, discount = ?, final_price = ?, payment_type = ?, down_payment = ?, loan_amount = ?, loan_period = ?, status = ?, remark = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(sale_price, discount, final_price, payment_type, down_payment, loan_amount, loan_period, status, remark, req.params.id);

  res.json({ message: '更新成功' });
};

const remove = (req, res) => {
  db.prepare('DELETE FROM sales_orders WHERE id = ?').run(req.params.id);
  res.json({ message: '删除成功' });
};

module.exports = { getAll, getById, create, update, remove };
