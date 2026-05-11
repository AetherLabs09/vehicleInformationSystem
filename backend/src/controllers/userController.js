const { db } = require('../database');

const getAll = (req, res) => {
  const { page = 1, pageSize = 10, keyword, role, department } = req.query;
  const offset = (page - 1) * pageSize;
  
  let sql = 'SELECT id, username, real_name, role, department, phone, status, created_at FROM users WHERE 1=1';
  const params = [];

  if (keyword) {
    sql += ' AND (username LIKE ? OR real_name LIKE ?)';
    params.push(`%${keyword}%`, `%${keyword}%`);
  }

  if (role) {
    sql += ' AND role = ?';
    params.push(role);
  }

  if (department) {
    sql += ' AND department = ?';
    params.push(department);
  }

  const countSql = sql.replace('SELECT id, username, real_name, role, department, phone, status, created_at', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), offset);

  const users = db.prepare(sql).all(...params);
  res.json({ list: users, total, page: parseInt(page), pageSize: parseInt(pageSize) });
};

const getById = (req, res) => {
  const user = db.prepare('SELECT id, username, real_name, role, department, phone, status, created_at FROM users WHERE id = ?')
    .get(req.params.id);
  
  if (!user) {
    return res.status(404).json({ message: '用户不存在' });
  }

  res.json(user);
};

const create = (req, res) => {
  const { username, password, real_name, role, department, phone } = req.body;
  
  const bcrypt = require('bcryptjs');
  const hashedPassword = bcrypt.hashSync(password || '123456', 10);

  try {
    const result = db.prepare(`
      INSERT INTO users (username, password, real_name, role, department, phone)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(username, hashedPassword, real_name, role || 'sales', department, phone);

    res.status(201).json({ id: result.lastInsertRowid, message: '创建成功' });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ message: '用户名已存在' });
    }
    throw error;
  }
};

const update = (req, res) => {
  const { id } = req.params;
  const { real_name, role, department, phone, status } = req.body;

  db.prepare(`
    UPDATE users SET real_name = ?, role = ?, department = ?, phone = ?, status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(real_name, role, department, phone, status, id);

  res.json({ message: '更新成功' });
};

const remove = (req, res) => {
  const { id } = req.params;
  
  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ message: '不能删除当前登录用户' });
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(id);
  res.json({ message: '删除成功' });
};

const resetPassword = (req, res) => {
  const { id } = req.params;
  const bcrypt = require('bcryptjs');
  const hashedPassword = bcrypt.hashSync('123456', 10);

  db.prepare('UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(hashedPassword, id);

  res.json({ message: '密码已重置为123456' });
};

module.exports = { getAll, getById, create, update, remove, resetPassword };
