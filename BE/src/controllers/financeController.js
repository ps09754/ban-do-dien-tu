const IncomeExpense = require('../models/IncomeExpense');
const { getPagination } = require('../utils/pagination');

const listFinance = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.type) {
      filter.type = req.query.type;
    }
    if (req.query.from || req.query.to) {
      filter.date = {};
      if (req.query.from) filter.date.$gte = new Date(req.query.from);
      if (req.query.to) filter.date.$lte = new Date(req.query.to);
    }

    const [items, total] = await Promise.all([
      IncomeExpense.find(filter)
        .skip(skip)
        .limit(limit)
        .sort({ date: -1 }),
      IncomeExpense.countDocuments(filter)
    ]);

    res.json({
      success: true,
      data: { items, page, limit, total }
    });
  } catch (err) {
    next(err);
  }
};

const getFinance = async (req, res, next) => {
  try {
    const record = await IncomeExpense.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }
    return res.json({ success: true, data: record });
  } catch (err) {
    return next(err);
  }
};

const createFinance = async (req, res, next) => {
  try {
    const record = await IncomeExpense.create(req.body);
    res.status(201).json({ success: true, data: record });
  } catch (err) {
    next(err);
  }
};

const updateFinance = async (req, res, next) => {
  try {
    const record = await IncomeExpense.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }
    return res.json({ success: true, data: record });
  } catch (err) {
    return next(err);
  }
};

const deleteFinance = async (req, res, next) => {
  try {
    const record = await IncomeExpense.findByIdAndDelete(req.params.id);
    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }
    return res.json({ success: true, data: record });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listFinance,
  getFinance,
  createFinance,
  updateFinance,
  deleteFinance
};
