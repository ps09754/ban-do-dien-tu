const IncomeExpense = require('../models/IncomeExpense');
const Sale = require('../models/Sale');

const buildDateMatch = (query) => {
  if (!query.from && !query.to) return null;
  const range = {};
  if (query.from) range.$gte = new Date(query.from);
  if (query.to) range.$lte = new Date(query.to);
  return { date: range };
};

const financeReport = async (req, res, next) => {
  try {
    const match = buildDateMatch(req.query) || {};

    const [income] = await IncomeExpense.aggregate([
      { $match: { ...match, type: 'income' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const [expense] = await IncomeExpense.aggregate([
      { $match: { ...match, type: 'expense' } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);

    const totalIncome = income ? income.total : 0;
    const totalExpense = expense ? expense.total : 0;

    res.json({
      success: true,
      data: {
        totalIncome,
        totalExpense,
        net: totalIncome - totalExpense
      }
    });
  } catch (err) {
    next(err);
  }
};

const salesReport = async (req, res, next) => {
  try {
    const group = req.query.group || 'day';
    const match = buildDateMatch(req.query) || {};

    if (group === 'product') {
      const data = await Sale.aggregate([
        { $match: match },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            quantity: { $sum: '$items.quantity' },
            revenue: {
              $sum: {
                $multiply: ['$items.quantity', '$items.price']
              }
            }
          }
        },
        {
          $lookup: {
            from: 'products',
            localField: '_id',
            foreignField: '_id',
            as: 'product'
          }
        },
        { $unwind: '$product' },
        {
          $project: {
            _id: 0,
            productId: '$product._id',
            productName: '$product.name',
            quantity: 1,
            revenue: 1
          }
        },
        { $sort: { revenue: -1 } }
      ]);

      return res.json({ success: true, data });
    }

    const format = group === 'month' ? '%Y-%m' : group === 'year' ? '%Y' : '%Y-%m-%d';

    const data = await Sale.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $dateToString: { format, date: '$date' } },
          orders: { $sum: 1 },
          revenue: { $sum: '$total' }
        }
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          period: '$_id',
          orders: 1,
          revenue: 1
        }
      }
    ]);

    return res.json({ success: true, data });
  } catch (err) {
    return next(err);
  }
};

module.exports = { financeReport, salesReport };
