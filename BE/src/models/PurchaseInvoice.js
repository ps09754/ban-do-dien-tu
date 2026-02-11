const mongoose = require('mongoose');

const purchaseItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, min: 1 },
    cost: { type: Number, required: true, min: 0 }
  },
  { _id: false }
);

const purchaseInvoiceSchema = new mongoose.Schema(
  {
    supplierName: { type: String, required: true, trim: true },
    items: { type: [purchaseItemSchema], required: true },
    totalCost: { type: Number, required: true, min: 0 },
    note: { type: String, default: '' },
    date: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model('PurchaseInvoice', purchaseInvoiceSchema);
