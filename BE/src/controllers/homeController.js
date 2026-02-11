const Banner = require('../models/Banner');
const Brand = require('../models/Brand');
const Category = require('../models/Category');
const News = require('../models/News');
const Product = require('../models/Product');

const FEATURES = [
  { title: 'Giao hàng nhanh', desc: 'Giao ngay trong ngày tại TP.HCM và Hà Nội.' },
  { title: 'Trả góp 0%', desc: 'Dễ dàng nâng cấp PC với nhiều ưu đãi.' },
  { title: 'Hàng chính hãng', desc: 'Bảo hành chính hãng, đổi mới nhanh.' },
  { title: 'Tư vấn kỹ thuật', desc: 'Hỗ trợ build PC, setup phòng net.' }
];

const getHome = async (req, res, next) => {
  try {
    const [heroBanners, promoBanners, brands, news, categories] = await Promise.all([
      Banner.find({ type: 'hero', isActive: true }).sort({ order: 1, createdAt: -1 }),
      Banner.find({ type: 'promo', isActive: true }).sort({ order: 1, createdAt: -1 }),
      Brand.find({ isActive: true }).sort({ order: 1, createdAt: -1 }),
      News.find({ isActive: true }).sort({ order: 1, publishedAt: -1 }).limit(6),
      Category.find({ isActive: true }).sort({ order: 1, createdAt: -1 })
    ]);

    const categoryBlocks = await Promise.all(
      categories.map(async (category) => {
        const products = await Product.find({ category: category._id, isActive: true })
          .sort({ sold: -1, createdAt: -1 })
          .limit(6);
        return { category, products };
      })
    );

    res.json({
      success: true,
      data: {
        heroBanners,
        promoBanners,
        features: FEATURES,
        categoryBlocks,
        brands,
        news
      }
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getHome };
