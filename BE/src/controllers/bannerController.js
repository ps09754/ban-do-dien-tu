const Banner = require('../models/Banner');
const { getPagination } = require('../utils/pagination');

const listBanners = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (req.query.type) {
      filter.type = req.query.type;
    }
    if (typeof req.query.isActive !== 'undefined') {
      filter.isActive = req.query.isActive === 'true';
    }

    const [items, total] = await Promise.all([
      Banner.find(filter).skip(skip).limit(limit).sort({ order: 1, createdAt: -1 }),
      Banner.countDocuments(filter)
    ]);

    res.json({ success: true, data: { items, page, limit, total } });
  } catch (err) {
    next(err);
  }
};

const getBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (!banner) {
      return res.status(404).json({ error: 'Banner not found' });
    }
    return res.json({ success: true, data: banner });
  } catch (err) {
    return next(err);
  }
};

const createBanner = async (req, res, next) => {
  try {
    const banner = await Banner.create(req.body);
    res.status(201).json({ success: true, data: banner });
  } catch (err) {
    next(err);
  }
};

const updateBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!banner) {
      return res.status(404).json({ error: 'Banner not found' });
    }
    return res.json({ success: true, data: banner });
  } catch (err) {
    return next(err);
  }
};

const deleteBanner = async (req, res, next) => {
  try {
    const banner = await Banner.findByIdAndDelete(req.params.id);
    if (!banner) {
      return res.status(404).json({ error: 'Banner not found' });
    }
    return res.json({ success: true, data: banner });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listBanners,
  getBanner,
  createBanner,
  updateBanner,
  deleteBanner
};
