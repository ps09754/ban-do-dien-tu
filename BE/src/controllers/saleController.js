const Sale = require('../models/Sale');
const Product = require('../models/Product');
const { getPagination } = require('../utils/pagination');

const computeTotals = (items) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountTotal = items.reduce(
    (sum, item) => sum + (item.discount || 0) * item.quantity,
    0
  );
  const total = Math.max(subtotal - discountTotal, 0);
  return { subtotal, discountTotal, total };
};

const adjustStockForSale = async (items) => {
  for (const item of items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity }
    });
  }
};

const listSales = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.from || req.query.to) {
      filter.date = {};
      if (req.query.from) filter.date.$gte = new Date(req.query.from);
      if (req.query.to) filter.date.$lte = new Date(req.query.to);
    }

    const [items, total] = await Promise.all([
      Sale.find(filter)
        .populate('items.product')
        .skip(skip)
        .limit(limit)
        .sort({ date: -1 }),
      Sale.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: { items, page, limit, total }
    });
  } catch (err) {
    next(err);
  }
};

const getSale = async (req, res, next) => {
  try {
    const sale = await Sale.findById(req.params.id).populate('items.product');
    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    return res.json({ success: true, data: sale });
  } catch (err) {
    return next(err);
  }
};

const createSale = async (req, res, next) => {
  try {
    const totals = computeTotals(req.body.items);
    const sale = await Sale.create({ ...req.body, ...totals });
    await adjustStockForSale(req.body.items);
    res.status(201).json({ success: true, data: sale });
  } catch (err) {
    next(err);
  }
};

const updateSale = async (req, res, next) => {
  try {
    const totals = computeTotals(req.body.items);
    const sale = await Sale.findByIdAndUpdate(
      req.params.id,
      { ...req.body, ...totals },
      { new: true, runValidators: true }
    );
    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    return res.json({ success: true, data: sale });
  } catch (err) {
    return next(err);
  }
};

const deleteSale = async (req, res, next) => {
  try {
    const sale = await Sale.findByIdAndDelete(req.params.id);
    if (!sale) {
      return res.status(404).json({ error: 'Sale not found' });
    }
    return res.json({ success: true, data: sale });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listSales,
  getSale,
  createSale,
  updateSale,
  deleteSale
};
