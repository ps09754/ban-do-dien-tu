const mongoose = require('mongoose');

const promotionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    type: { type: String, enum: ['percent', 'fixed'], default: 'percent' },
    value: { type: Number, default: 0, min: 0 },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isActive: { type: Boolean, default: true },
    items: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        discountPercent: { type: Number, required: true, min: 0, max: 100 }
      }
    ],
    applyToProducts: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    applyToCategories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Promotion', promotionSchema);
