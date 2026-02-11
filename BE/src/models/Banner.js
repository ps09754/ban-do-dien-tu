const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['hero', 'promo', 'category'], required: true },
    title: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    image: { type: String, required: true },
    link: { type: String, default: '' },
    badge: { type: String, default: '' },
    order: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Banner', bannerSchema);
