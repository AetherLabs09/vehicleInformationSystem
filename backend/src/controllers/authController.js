const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../database');

const JWT_SECRET = process.env.JWT_SECRET || 'car-dealership-secret-key';

const login = (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({ message: '用户名和密码不能为空' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ? AND status = 1').get(username);
  
  if (!user) {
    return res.status(401).json({ message: '用户名或密码错误' });
  }

  const isValidPassword = bcrypt.compareSync(password, user.password);
  if (!isValidPassword) {
    return res.status(401).json({ message: '用户名或密码错误' });
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  db.prepare(`
    INSERT INTO operation_logs (user_id, module, action, detail, ip)
    VALUES (?, ?, ?, ?, ?)
  `).run(user.id, '认证', '登录', '用户登录成功', req.ip);

  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      real_name: user.real_name,
      role: user.role,
      department: user.department
    }
  });
};

const changePassword = (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const userId = req.user.id;

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) {
    return res.status(404).json({ message: '用户不存在' });
  }

  const isValidPassword = bcrypt.compareSync(oldPassword, user.password);
  if (!isValidPassword) {
    return res.status(400).json({ message: '原密码错误' });
  }

  const hashedPassword = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(hashedPassword, userId);

  res.json({ message: '密码修改成功' });
};

const getCurrentUser = (req, res) => {
  const user = db.prepare('SELECT id, username, real_name, role, department, phone, created_at FROM users WHERE id = ?')
    .get(req.user.id);
  
  if (!user) {
    return res.status(404).json({ message: '用户不存在' });
  }

  res.json(user);
};

module.exports = { login, changePassword, getCurrentUser };
