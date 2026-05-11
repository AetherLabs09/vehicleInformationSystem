const { db } = require('../database');

const getAll = (req, res) => {
  const { page = 1, pageSize = 10, keyword, type, status } = req.query;
  const offset = (page - 1) * pageSize;

  let sql = `
    SELECT mr.*, v.vin, cm.name as model_name, c.name as customer_name, u.real_name as technician_name
    FROM maintenance_records mr
    LEFT JOIN vehicles v ON mr.vehicle_id = v.id
    LEFT JOIN car_models cm ON v.model_id = cm.id
    LEFT JOIN customers c ON mr.customer_id = c.id
    LEFT JOIN users u ON mr.technician_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (keyword) {
    sql += ' AND (v.vin LIKE ? OR c.name LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }

  if (type) {
    sql += ' AND mr.type = ?';
    params.push(type);
  }

  if (status) {
    sql += ' AND mr.status = ?';
    params.push(status);
  }

  const countSql = sql.replace('SELECT mr.*, v.vin, cm.name as model_name, c.name as customer_name, u.real_name as technician_name', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  sql += ' ORDER BY mr.created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), offset);

  const records = db.prepare(sql).all(...params);
  res.json({ list: records, total, page: parseInt(page), pageSize: parseInt(pageSize) });
};

const getById = (req, res) => {
  const record = db.prepare(`
    SELECT mr.*, v.vin, v.color, cm.name as model_name, cs.name as series_name, b.name as brand_name, c.name as customer_name, c.phone as customer_phone, u.real_name as technician_name
    FROM maintenance_records mr
    LEFT JOIN vehicles v ON mr.vehicle_id = v.id
    LEFT JOIN car_models cm ON v.model_id = cm.id
    LEFT JOIN car_series cs ON cm.series_id = cs.id
    LEFT JOIN brands b ON cs.brand_id = b.id
    LEFT JOIN customers c ON mr.customer_id = c.id
    LEFT JOIN users u ON mr.technician_id = u.id
    WHERE mr.id = ?
  `).get(req.params.id);

  if (!record) {
    return res.status(404).json({ message: '记录不存在' });
  }
  res.json(record);
};

const create = (req, res) => {
  const { vehicle_id, customer_id, type, items, fault_description, cost, start_date, technician_id, remark } = req.body;

  const result = db.prepare(`
    INSERT INTO maintenance_records (vehicle_id, customer_id, type, items, fault_description, cost, start_date, technician_id, remark)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(vehicle_id, customer_id, type, items, fault_description, cost, start_date, technician_id, remark);

  res.status(201).json({ id: result.lastInsertRowid, message: '创建成功' });
};

const update = (req, res) => {
  const { items, fault_description, cost, end_date, status, remark } = req.body;

  db.prepare(`
    UPDATE maintenance_records SET items = ?, fault_description = ?, cost = ?, end_date = ?, status = ?, remark = ?
    WHERE id = ?
  `).run(items, fault_description, cost, end_date, status, remark, req.params.id);

  res.json({ message: '更新成功' });
};

const remove = (req, res) => {
  db.prepare('DELETE FROM maintenance_records WHERE id = ?').run(req.params.id);
  res.json({ message: '删除成功' });
};

module.exports = { getAll, getById, create, update, remove };
