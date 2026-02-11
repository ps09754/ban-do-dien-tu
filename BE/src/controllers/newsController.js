const News = require('../models/News');
const { getPagination } = require('../utils/pagination');

const listNews = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = {};
    if (typeof req.query.isActive !== 'undefined') {
      filter.isActive = req.query.isActive === 'true';
    }

    const [items, total] = await Promise.all([
      News.find(filter).skip(skip).limit(limit).sort({ order: 1, publishedAt: -1 }),
      News.countDocuments(filter)
    ]);

    res.json({ success: true, data: { items, page, limit, total } });
  } catch (err) {
    next(err);
  }
};

const getNews = async (req, res, next) => {
  try {
    const news = await News.findById(req.params.id);
    if (!news) {
      return res.status(404).json({ error: 'News not found' });
    }
    return res.json({ success: true, data: news });
  } catch (err) {
    return next(err);
  }
};

const createNews = async (req, res, next) => {
  try {
    const news = await News.create(req.body);
    res.status(201).json({ success: true, data: news });
  } catch (err) {
    next(err);
  }
};

const updateNews = async (req, res, next) => {
  try {
    const news = await News.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });
    if (!news) {
      return res.status(404).json({ error: 'News not found' });
    }
    return res.json({ success: true, data: news });
  } catch (err) {
    return next(err);
  }
};

const deleteNews = async (req, res, next) => {
  try {
    const news = await News.findByIdAndDelete(req.params.id);
    if (!news) {
      return res.status(404).json({ error: 'News not found' });
    }
    return res.json({ success: true, data: news });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  listNews,
  getNews,
  createNews,
  updateNews,
  deleteNews
};
