const { db } = require('../database');

const getAll = (req, res) => {
  const brands = db.prepare('SELECT * FROM brands ORDER BY created_at DESC').all();
  res.json(brands);
};

const getById = (req, res) => {
  const brand = db.prepare('SELECT * FROM brands WHERE id = ?').get(req.params.id);
  if (!brand) {
    return res.status(404).json({ message: '品牌不存在' });
  }
  res.json(brand);
};

const create = (req, res) => {
  const { name, logo, description } = req.body;
  const result = db.prepare('INSERT INTO brands (name, logo, description) VALUES (?, ?, ?)')
    .run(name, logo, description);
  res.status(201).json({ id: result.lastInsertRowid, message: '创建成功' });
};

const update = (req, res) => {
  const { name, logo, description, status } = req.body;
  db.prepare('UPDATE brands SET name = ?, logo = ?, description = ?, status = ? WHERE id = ?')
    .run(name, logo, description, status, req.params.id);
  res.json({ message: '更新成功' });
};

const remove = (req, res) => {
  db.prepare('DELETE FROM brands WHERE id = ?').run(req.params.id);
  res.json({ message: '删除成功' });
};

const getSeries = (req, res) => {
  const series = db.prepare('SELECT * FROM car_series WHERE brand_id = ? ORDER BY created_at DESC')
    .all(req.params.brandId);
  res.json(series);
};

const createSeries = (req, res) => {
  const { name, description } = req.body;
  const result = db.prepare('INSERT INTO car_series (brand_id, name, description) VALUES (?, ?, ?)')
    .run(req.params.brandId, name, description);
  res.status(201).json({ id: result.lastInsertRowid, message: '创建成功' });
};

const getModels = (req, res) => {
  const models = db.prepare(`
    SELECT cm.*, cs.name as series_name, b.name as brand_name
    FROM car_models cm
    LEFT JOIN car_series cs ON cm.series_id = cs.id
    LEFT JOIN brands b ON cs.brand_id = b.id
    WHERE cm.series_id = ?
    ORDER BY cm.created_at DESC
  `).all(req.params.seriesId);
  res.json(models);
};

const createModel = (req, res) => {
  const { name, year, engine_type, transmission, fuel_type, seat_count, guide_price, description } = req.body;
  const result = db.prepare(`
    INSERT INTO car_models (series_id, name, year, engine_type, transmission, fuel_type, seat_count, guide_price, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(req.params.seriesId, name, year, engine_type, transmission, fuel_type, seat_count, guide_price, description);
  res.status(201).json({ id: result.lastInsertRowid, message: '创建成功' });
};

module.exports = { getAll, getById, create, update, remove, getSeries, createSeries, getModels, createModel };
