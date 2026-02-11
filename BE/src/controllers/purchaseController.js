const PurchaseInvoice = require('../models/PurchaseInvoice');
const Product = require('../models/Product');
const { getPagination } = require('../utils/pagination');

const computeTotal = (items) => {
  return items.reduce((sum, item) => sum + item.cost * item.quantity, 0);
};

const adjustStockForPurchase = async (items) => {
  for (const item of items) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: item.quantity }
    });
  }
};

const listPurchases = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.from || req.query.to) {
      filter.date = {};
      if (req.query.from) filter.date.$gte = new Date(req.query.from);
      if (req.query.to) filter.date.$lte = new Date(req.query.to);
    }

    const [items, total] = await Promise.all([
      PurchaseInvoice.find(filter)
        .populate('items.product')
        .skip(skip)
        .limit(limit)
        .sort({ date: -1 }),
      PurchaseInvoice.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: { items, page, limit, total }
    });
  } catch (err) {
    next(err);
  }
};

const getPurchase = async (req, res, next) => {
  try {
    const invoice = await PurchaseInvoice.findById(req.params.id).populate(
      'items.product'
    );
    if (!invoice) {
      return res.status(404).json({ error: 'Purchase invoice not found' });
    }
    return res.json({ success: true, data: invoice });
  } catch (err) {
    return next(err);
  }
};

const createPurchase = async (req, res, next) => {
  try {
    const totalCost = computeTotal(req.body.items);
    const invoice = await PurchaseInvoice.create({
      ...req.body,
      totalCost
    });

    await adjustStockForPurchase(req.body.items);

    res.status(201).json({ success: true, data: invoice });
  } catch (err) {
    next(err);
  }
};

const updatePurchase = async (req, res, next) => {
  try {
    const totalCost = computeTotal(req.body.items);
    const invoice = await PurchaseInvoice.findByIdAndUpdate(
      req.params.id,
      { ...req.body, totalCost },
      { new: true, runValidators: true }
    );
    if (!invoice) {
      return res.status(404).json({ error: 'Purchase invoice not found' });
    }
    return res.json({ success: true, data: invoice });
  } catch (err) {
    return next(err);
  }
};

const deletePurchase = async (req, res, next) => {
  try {
    const invoice = await PurchaseInvoice.findByIdAndDelete(req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Purchase invoice not found' });
    }
    return res.json({ success: true, data: invoice });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listPurchases,
  getPurchase,
  createPurchase,
  updatePurchase,
  deletePurchase
};
