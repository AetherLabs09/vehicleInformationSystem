const { db } = require('../database');

const getAll = (req, res) => {
  const { page = 1, pageSize = 10, keyword, customer_type, status, sales_id } = req.query;
  const offset = (page - 1) * pageSize;

  let sql = `
    SELECT c.*, u.real_name as sales_name
    FROM customers c
    LEFT JOIN users u ON c.sales_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (keyword) {
    sql += ' AND (c.name LIKE ? OR c.phone LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }

  if (customer_type) {
    sql += ' AND c.customer_type = ?';
    params.push(customer_type);
  }

  if (status) {
    sql += ' AND c.status = ?';
    params.push(status);
  }

  if (sales_id) {
    sql += ' AND c.sales_id = ?';
    params.push(sales_id);
  }

  const countSql = sql.replace('SELECT c.*, u.real_name as sales_name', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  sql += ' ORDER BY c.created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), offset);

  const customers = db.prepare(sql).all(...params);
  res.json({ list: customers, total, page: parseInt(page), pageSize: parseInt(pageSize) });
};

const getById = (req, res) => {
  const customer = db.prepare(`
    SELECT c.*, u.real_name as sales_name
    FROM customers c
    LEFT JOIN users u ON c.sales_id = u.id
    WHERE c.id = ?
  `).get(req.params.id);

  if (!customer) {
    return res.status(404).json({ message: '客户不存在' });
  }
  res.json(customer);
};

const create = (req, res) => {
  const { name, phone, email, id_card, address, customer_type, intention_model, budget_range, source, tags, sales_id } = req.body;

  const result = db.prepare(`
    INSERT INTO customers (name, phone, email, id_card, address, customer_type, intention_model, budget_range, source, tags, sales_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(name, phone, email, id_card, address, customer_type || 'potential', intention_model, budget_range, source, tags, sales_id);

  res.status(201).json({ id: result.lastInsertRowid, message: '创建成功' });
};

const update = (req, res) => {
  const { name, phone, email, id_card, address, customer_type, intention_model, budget_range, source, tags, status, sales_id } = req.body;

  db.prepare(`
    UPDATE customers SET name = ?, phone = ?, email = ?, id_card = ?, address = ?, customer_type = ?, intention_model = ?, budget_range = ?, source = ?, tags = ?, status = ?, sales_id = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(name, phone, email, id_card, address, customer_type, intention_model, budget_range, source, tags, status, sales_id, req.params.id);

  res.json({ message: '更新成功' });
};

const remove = (req, res) => {
  db.prepare('DELETE FROM customers WHERE id = ?').run(req.params.id);
  res.json({ message: '删除成功' });
};

const getFollowRecords = (req, res) => {
  const records = db.prepare(`
    SELECT fr.*, u.real_name as sales_name
    FROM follow_records fr
    LEFT JOIN users u ON fr.sales_id = u.id
    WHERE fr.customer_id = ?
    ORDER BY fr.created_at DESC
  `).all(req.params.customerId);
  res.json(records);
};

const addFollowRecord = (req, res) => {
  const { customer_id, content, follow_type, next_follow_date, result } = req.body;

  const result_db = db.prepare(`
    INSERT INTO follow_records (customer_id, sales_id, content, follow_type, next_follow_date, result)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(customer_id, req.user.id, content, follow_type, next_follow_date, result);

  db.prepare('UPDATE customers SET updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(customer_id);

  res.status(201).json({ id: result_db.lastInsertRowid, message: '添加成功' });
};

module.exports = { getAll, getById, create, update, remove, getFollowRecords, addFollowRecord };
