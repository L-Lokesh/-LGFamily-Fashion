const mongoose = require('mongoose');

/**
 * Variants are stored inside each product document. Keeping them embedded makes
 * stock checks and decrements atomic per product and avoids extra joins.
 */
const variantSchema = new mongoose.Schema(
  {
    size: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    colorHex: { type: String, default: '#1C1C1C' },
    sku: { type: String, required: true, trim: true, uppercase: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
    priceOverride: { type: Number, min: 0, default: null },
    isActive: { type: Boolean, default: true },
  },
  { _id: true }
);

module.exports = variantSchema;
