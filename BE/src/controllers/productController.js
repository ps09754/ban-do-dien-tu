const Product = require('../models/Product');
const { getPagination } = require('../utils/pagination');

const listProducts = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const and = [];
    if (req.query.category) {
      and.push({ category: req.query.category });
    }
    if (typeof req.query.isActive !== 'undefined') {
      and.push({ isActive: req.query.isActive === 'true' });
    }
    if (req.query.search) {
      and.push({
        $or: [
          { name: { $regex: req.query.search, $options: 'i' } },
          { sku: { $regex: req.query.search, $options: 'i' } }
        ]
      });
    }
    if (req.query.brand) {
      const brands = String(req.query.brand)
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
      if (brands.length) {
        and.push({ brand: { $in: brands } });
      }
    }
    if (typeof req.query.minPrice !== 'undefined' || typeof req.query.maxPrice !== 'undefined') {
      const minPrice = Number(req.query.minPrice || 0);
      const maxPrice = Number(req.query.maxPrice || 0);
      const priceFilter = {};
      if (!Number.isNaN(minPrice) && minPrice > 0) {
        priceFilter.$gte = minPrice;
      }
      if (!Number.isNaN(maxPrice) && maxPrice > 0) {
        priceFilter.$lte = maxPrice;
      }
      if (Object.keys(priceFilter).length) {
        and.push({ price: priceFilter });
      }
    }
    if (req.query.discounted === 'true') {
      and.push({
        $or: [
          { discountPercent: { $gt: 0 } },
          { $expr: { $gt: ['$oldPrice', '$price'] } }
        ]
      });
    }

    const filter = and.length ? { $and: and } : {};
    const sortKey = String(req.query.sort || 'newest');
    const sortMap = {
      discount: { discountPercent: -1, createdAt: -1 },
      price_asc: { price: 1, createdAt: -1 },
      price_desc: { price: -1, createdAt: -1 },
      sold_desc: { sold: -1, createdAt: -1 },
      newest: { createdAt: -1 }
    };
    const sort = sortMap[sortKey] || sortMap.newest;

    const [items, total] = await Promise.all([
      Product.find(filter)
        .populate('category')
        .skip(skip)
        .limit(limit)
        .sort(sort),
      Product.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: {
        items,
        page,
        limit,
        total
      }
    });
  } catch (err) {
    next(err);
  }
};

const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category');
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    return res.json({ success: true, data: product });
  } catch (err) {
    return next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    return res.json({ success: true, data: product });
  } catch (err) {
    return next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    return res.json({ success: true, data: product });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct
};
