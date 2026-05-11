const { db } = require('../database');

const getAll = (req, res) => {
  const { page = 1, pageSize = 10, keyword, category } = req.query;
  const offset = (page - 1) * pageSize;

  let sql = 'SELECT * FROM parts WHERE 1=1';
  const params = [];

  if (keyword) {
    sql += ' AND (part_no LIKE ? OR name LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }

  if (category) {
    sql += ' AND category = ?';
    params.push(category);
  }

  const countSql = sql.replace('SELECT *', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), offset);

  const parts = db.prepare(sql).all(...params);
  res.json({ list: parts, total, page: parseInt(page), pageSize: parseInt(pageSize) });
};

const getById = (req, res) => {
  const part = db.prepare('SELECT * FROM parts WHERE id = ?').get(req.params.id);
  if (!part) {
    return res.status(404).json({ message: '配件不存在' });
  }
  res.json(part);
};

const create = (req, res) => {
  const { part_no, name, category, brand, specification, unit, purchase_price, sale_price, stock, min_stock, location } = req.body;

  try {
    const result = db.prepare(`
      INSERT INTO parts (part_no, name, category, brand, specification, unit, purchase_price, sale_price, stock, min_stock, location)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(part_no, name, category, brand, specification, unit, purchase_price, sale_price, stock || 0, min_stock || 5, location);

    res.status(201).json({ id: result.lastInsertRowid, message: '创建成功' });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ message: '配件编号已存在' });
    }
    throw error;
  }
};

const update = (req, res) => {
  const { name, category, brand, specification, unit, purchase_price, sale_price, stock, min_stock, location, status } = req.body;

  db.prepare(`
    UPDATE parts SET name = ?, category = ?, brand = ?, specification = ?, unit = ?, purchase_price = ?, sale_price = ?, stock = ?, min_stock = ?, location = ?, status = ?
    WHERE id = ?
  `).run(name, category, brand, specification, unit, purchase_price, sale_price, stock, min_stock, location, status, req.params.id);

  res.json({ message: '更新成功' });
};

const remove = (req, res) => {
  db.prepare('DELETE FROM parts WHERE id = ?').run(req.params.id);
  res.json({ message: '删除成功' });
};

const stockIn = (req, res) => {
  const { part_id, quantity } = req.body;

  db.prepare('UPDATE parts SET stock = stock + ? WHERE id = ?').run(quantity, part_id);

  db.prepare(`
    INSERT INTO parts_usage (part_id, quantity, operator_id, usage_type, remark)
    VALUES (?, ?, ?, 'in', '入库')
  `).run(part_id, quantity, req.user.id);

  res.json({ message: '入库成功' });
};

const stockOut = (req, res) => {
  const { part_id, quantity, maintenance_id, remark } = req.body;

  const part = db.prepare('SELECT stock FROM parts WHERE id = ?').get(part_id);
  if (!part || part.stock < quantity) {
    return res.status(400).json({ message: '库存不足' });
  }

  db.prepare('UPDATE parts SET stock = stock - ? WHERE id = ?').run(quantity, part_id);

  db.prepare(`
    INSERT INTO parts_usage (part_id, maintenance_id, quantity, operator_id, usage_type, remark)
    VALUES (?, ?, ?, ?, 'out', ?)
  `).run(part_id, maintenance_id, quantity, req.user.id, remark);

  res.json({ message: '出库成功' });
};

const getLowStock = (req, res) => {
  const parts = db.prepare('SELECT * FROM parts WHERE stock <= min_stock AND status = 1').all();
  res.json(parts);
};

const getUsageRecords = (req, res) => {
  const records = db.prepare(`
    SELECT pu.*, p.name as part_name, p.part_no, u.real_name as operator_name
    FROM parts_usage pu
    LEFT JOIN parts p ON pu.part_id = p.id
    LEFT JOIN users u ON pu.operator_id = u.id
    ORDER BY pu.created_at DESC
  `).all();
  res.json(records);
};

module.exports = { getAll, getById, create, update, remove, stockIn, stockOut, getLowStock, getUsageRecords };
