const Promotion = require('../models/Promotion');
const { getPagination } = require('../utils/pagination');

const buildActiveFilter = (now = new Date()) => ({
  isActive: true,
  startDate: { $lte: now },
  endDate: { $gte: now }
});

const listPromotions = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (typeof req.query.isActive !== 'undefined') {
      filter.isActive = req.query.isActive === 'true';
    }

    const [items, total] = await Promise.all([
      Promotion.find(filter)
        .populate('items.product applyToProducts applyToCategories')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      Promotion.countDocuments(filter)
    ]);

    res.json({ success: true, data: { items, page, limit, total } });
  } catch (err) {
    next(err);
  }
};

const listActivePromotionItems = async (req, res, next) => {
  try {
    const now = new Date();
    const promotions = await Promotion.find(buildActiveFilter(now)).populate('items.product');

    const items = [];
    const seen = new Set();
    for (const promo of promotions) {
      for (const item of promo.items || []) {
        if (!item.product) continue;
        const productId = item.product._id.toString();
        if (seen.has(productId)) continue;
        seen.add(productId);
        const price = item.product.price || 0;
        const salePrice = Math.max(Math.round(price * (1 - item.discountPercent / 100)), 0);

        items.push({
          promoId: promo._id,
          promoName: promo.name,
          startDate: promo.startDate,
          endDate: promo.endDate,
          discountPercent: item.discountPercent,
          salePrice,
          product: item.product
        });
      }
    }

    res.json({ success: true, data: { items, total: items.length } });
  } catch (err) {
    next(err);
  }
};

const getPromotion = async (req, res, next) => {
  try {
    const promo = await Promotion.findById(req.params.id).populate(
      'items.product applyToProducts applyToCategories'
    );
    if (!promo) {
      return res.status(404).json({ error: 'Promotion not found' });
    }
    return res.json({ success: true, data: promo });
  } catch (err) {
    return next(err);
  }
};

const createPromotion = async (req, res, next) => {
  try {
    const items = Array.isArray(req.body.items) ? req.body.items : [];
    if (!items.length) {
      return res.status(400).json({ error: 'Promotion items are required' });
    }

    const productIds = items
      .map((item) => item.product)
      .filter(Boolean)
      .map((id) => id.toString());
    const uniqueIds = new Set(productIds);
    if (uniqueIds.size !== productIds.length) {
      return res.status(400).json({ error: 'Duplicate products in promotion items' });
    }

    const now = new Date();
    const conflict = await Promotion.findOne({
      ...buildActiveFilter(now),
      'items.product': { $in: productIds }
    }).select('_id name');
    if (conflict) {
      return res.status(400).json({ error: 'Product already in active promotion' });
    }

    const promo = await Promotion.create({ ...req.body, items });
    res.status(201).json({ success: true, data: promo });
  } catch (err) {
    next(err);
  }
};

const updatePromotion = async (req, res, next) => {
  try {
    const promo = await Promotion.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!promo) {
      return res.status(404).json({ error: 'Promotion not found' });
    }
    return res.json({ success: true, data: promo });
  } catch (err) {
    return next(err);
  }
};

const deletePromotion = async (req, res, next) => {
  try {
    const promo = await Promotion.findByIdAndDelete(req.params.id);
    if (!promo) {
      return res.status(404).json({ error: 'Promotion not found' });
    }
    return res.json({ success: true, data: promo });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listPromotions,
  listActivePromotionItems,
  getPromotion,
  createPromotion,
  updatePromotion,
  deletePromotion
};
