const { db } = require('../database');

const getOperationLogs = (req, res) => {
  const { page = 1, pageSize = 20, user_id, module, start_date, end_date } = req.query;
  const offset = (page - 1) * pageSize;

  let sql = `
    SELECT ol.*, u.username, u.real_name
    FROM operation_logs ol
    LEFT JOIN users u ON ol.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  if (user_id) {
    sql += ' AND ol.user_id = ?';
    params.push(user_id);
  }

  if (module) {
    sql += ' AND ol.module = ?';
    params.push(module);
  }

  if (start_date && end_date) {
    sql += ' AND DATE(ol.created_at) BETWEEN ? AND ?';
    params.push(start_date, end_date);
  }

  const countSql = sql.replace('SELECT ol.*, u.username, u.real_name', 'SELECT COUNT(*) as total');
  const total = db.prepare(countSql).get(...params).total;

  sql += ' ORDER BY ol.created_at DESC LIMIT ? OFFSET ?';
  params.push(parseInt(pageSize), offset);

  const logs = db.prepare(sql).all(...params);
  res.json({ list: logs, total, page: parseInt(page), pageSize: parseInt(pageSize) });
};

const getDepartments = (req, res) => {
  const departments = ['销售部', '售后部', '财务部', '管理层', '展厅部'];
  res.json(departments);
};

const getRoles = (req, res) => {
  const roles = [
    { value: 'admin', label: '管理员' },
    { value: 'sales', label: '销售顾问' },
    { value: 'after_sales', label: '售后人员' },
    { value: 'finance', label: '财务人员' }
  ];
  res.json(roles);
};

const getVehicleStatuses = (req, res) => {
  const statuses = [
    { value: 'in_stock', label: '在库' },
    { value: 'on_display', label: '展厅展示' },
    { value: 'reserved', label: '已预订' },
    { value: 'sold', label: '已售出' }
  ];
  res.json(statuses);
};

const getCustomerTypes = (req, res) => {
  const types = [
    { value: 'potential', label: '潜在客户' },
    { value: 'intention', label: '意向客户' },
    { value: 'purchased', label: '已购车客户' }
  ];
  res.json(types);
};

const getCustomerStatuses = (req, res) => {
  const statuses = [
    { value: 'following', label: '跟进中' },
    { value: 'negotiating', label: '洽谈中' },
    { value: 'purchased', label: '已成交' },
    { value: 'lost', label: '已流失' }
  ];
  res.json(statuses);
};

const getOrderStatuses = (req, res) => {
  const statuses = [
    { value: 'pending', label: '待确认' },
    { value: 'confirmed', label: '已确认' },
    { value: 'completed', label: '已完成' },
    { value: 'cancelled', label: '已取消' }
  ];
  res.json(statuses);
};

const getMaintenanceTypes = (req, res) => {
  const types = [
    { value: 'maintenance', label: '保养' },
    { value: 'repair', label: '维修' },
    { value: 'inspection', label: '检测' }
  ];
  res.json(types);
};

const getPartCategories = (req, res) => {
  const categories = ['发动机配件', '底盘配件', '车身配件', '电气系统', '内饰配件', '外观配件', '消耗品'];
  res.json(categories);
};

module.exports = {
  getOperationLogs,
  getDepartments,
  getRoles,
  getVehicleStatuses,
  getCustomerTypes,
  getCustomerStatuses,
  getOrderStatuses,
  getMaintenanceTypes,
  getPartCategories
};
