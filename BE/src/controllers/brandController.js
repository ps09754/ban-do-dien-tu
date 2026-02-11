const Brand = require('../models/Brand');
const { getPagination } = require('../utils/pagination');

const listBrands = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (typeof req.query.isActive !== 'undefined') {
      filter.isActive = req.query.isActive === 'true';
    }

    const [items, total] = await Promise.all([
      Brand.find(filter).skip(skip).limit(limit).sort({ order: 1, createdAt: -1 }),
      Brand.countDocuments(filter)
    ]);

    res.json({ success: true, data: { items, page, limit, total } });
  } catch (err) {
    next(err);
  }
};

const getBrand = async (req, res, next) => {
  try {
    const brand = await Brand.findById(req.params.id);
    if (!brand) {
      return res.status(404).json({ error: 'Brand not found' });
    }
    return res.json({ success: true, data: brand });
  } catch (err) {
    return next(err);
  }
};

const createBrand = async (req, res, next) => {
  try {
    const brand = await Brand.create(req.body);
    res.status(201).json({ success: true, data: brand });
  } catch (err) {
    next(err);
  }
};

const updateBrand = async (req, res, next) => {
  try {
    const brand = await Brand.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!brand) {
      return res.status(404).json({ error: 'Brand not found' });
    }
    return res.json({ success: true, data: brand });
  } catch (err) {
    return next(err);
  }
};

const deleteBrand = async (req, res, next) => {
  try {
    const brand = await Brand.findByIdAndDelete(req.params.id);
    if (!brand) {
      return res.status(404).json({ error: 'Brand not found' });
    }
    return res.json({ success: true, data: brand });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listBrands,
  getBrand,
  createBrand,
  updateBrand,
  deleteBrand
};
