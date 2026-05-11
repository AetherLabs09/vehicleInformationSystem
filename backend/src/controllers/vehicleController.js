const { db } = require('../database');

const getAll = (req, res) => {
  const { page = 1, pageSize = 10, status, keyword, brand_id } = req.query;
  const offset = (page - 1) * pageSize;

  let sql = `
    SELECT v.*, cm.name as model_name, cs.name as series_name, b.name as brand_name
    FROM vehicles v
    LEFT JOIN car_models cm ON v.model_id = cm.id
    LEFT JOIN car_series cs ON cm.series_id = cs.id
    LEFT JOIN brands b ON cs.brand_id = b.id
    WHERE 1=1
  `;
  const params = [];

  if (status) {
    sql += ' AND v.status = ?';
    params.push(status);
  }

  if (keyword) {
    sql += ' AND (v.vin LIKE ? OR v.engine_no LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }

  if (brand_id) {
    sql += ' AND b.id = ?';
    params.push(brand_id);
  }

  const countSql = sql.replace('SELECT v.*, cm.name as model_name, cs.name as series_name, b.name as brand_name', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  sql += ' ORDER BY v.created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), offset);

  const vehicles = db.prepare(sql).all(...params);
  res.json({ list: vehicles, total, page: parseInt(page), pageSize: parseInt(pageSize) });
};

const getById = (req, res) => {
  const vehicle = db.prepare(`
    SELECT v.*, cm.name as model_name, cs.name as series_name, b.name as brand_name
    FROM vehicles v
    LEFT JOIN car_models cm ON v.model_id = cm.id
    LEFT JOIN car_series cs ON cm.series_id = cs.id
    LEFT JOIN brands b ON cs.brand_id = b.id
    WHERE v.id = ?
  `).get(req.params.id);

  if (!vehicle) {
    return res.status(404).json({ message: '车辆不存在' });
  }
  res.json(vehicle);
};

const create = (req, res) => {
  const { vin, model_id, engine_no, color, interior_color, purchase_price, sale_price, location, warehouse_date } = req.body;

  try {
    const result = db.prepare(`
      INSERT INTO vehicles (vin, model_id, engine_no, color, interior_color, purchase_price, sale_price, location, warehouse_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(vin, model_id, engine_no, color, interior_color, purchase_price, sale_price, location, warehouse_date);

    res.status(201).json({ id: result.lastInsertRowid, message: '入库成功' });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ message: '车架号已存在' });
    }
    throw error;
  }
};

const update = (req, res) => {
  const { color, interior_color, purchase_price, sale_price, status, location } = req.body;
  
  db.prepare(`
    UPDATE vehicles SET color = ?, interior_color = ?, purchase_price = ?, sale_price = ?, status = ?, location = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(color, interior_color, purchase_price, sale_price, status, location, req.params.id);

  res.json({ message: '更新成功' });
};

const remove = (req, res) => {
  db.prepare('DELETE FROM vehicles WHERE id = ?').run(req.params.id);
  res.json({ message: '删除成功' });
};

const transfer = (req, res) => {
  const { vehicle_id, from_department, to_department, transfer_type, remark } = req.body;

  db.prepare(`
    INSERT INTO transfer_records (vehicle_id, from_department, to_department, transfer_type, operator_id, remark)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(vehicle_id, from_department, to_department, transfer_type, req.user.id, remark);

  db.prepare('UPDATE vehicles SET location = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(to_department, vehicle_id);

  res.json({ message: '调拨成功' });
};

const getTransferRecords = (req, res) => {
  const records = db.prepare(`
    SELECT tr.*, v.vin, u.real_name as operator_name
    FROM transfer_records tr
    LEFT JOIN vehicles v ON tr.vehicle_id = v.id
    LEFT JOIN users u ON tr.operator_id = u.id
    ORDER BY tr.created_at DESC
  `).all();
  res.json(records);
};

const getShowroomVehicles = (req, res) => {
  const vehicles = db.prepare(`
    SELECT sv.*, v.vin, v.color, cm.name as model_name, cs.name as series_name, b.name as brand_name
    FROM showroom_vehicles sv
    LEFT JOIN vehicles v ON sv.vehicle_id = v.id
    LEFT JOIN car_models cm ON v.model_id = cm.id
    LEFT JOIN car_series cs ON cm.series_id = cs.id
    LEFT JOIN brands b ON cs.brand_id = b.id
    WHERE sv.status = 'on_display'
    ORDER BY sv.display_date DESC
  `).all();
  res.json(vehicles);
};

const addToShowroom = (req, res) => {
  const { vehicle_id, showroom_location } = req.body;

  const existing = db.prepare('SELECT id FROM showroom_vehicles WHERE vehicle_id = ? AND status = ?')
    .get(vehicle_id, 'on_display');
  
  if (existing) {
    return res.status(400).json({ message: '该车辆已在展厅中' });
  }

  db.prepare(`
    INSERT INTO showroom_vehicles (vehicle_id, showroom_location, display_date)
    VALUES (?, ?, DATE('now'))
  `).run(vehicle_id, showroom_location);

  db.prepare("UPDATE vehicles SET status = 'on_display', updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .run(vehicle_id);

  res.json({ message: '上架成功' });
};

const removeFromShowroom = (req, res) => {
  db.prepare("UPDATE showroom_vehicles SET status = 'removed' WHERE vehicle_id = ? AND status = 'on_display'")
    .run(req.params.vehicleId);

  db.prepare("UPDATE vehicles SET status = 'in_stock', updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .run(req.params.vehicleId);

  res.json({ message: '下架成功' });
};

module.exports = { 
  getAll, getById, create, update, remove, transfer, getTransferRecords,
  getShowroomVehicles, addToShowroom, removeFromShowroom
};
