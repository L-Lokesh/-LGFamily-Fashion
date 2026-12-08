const mongoose = require('mongoose');
const slugify = require('../utils/slugify');
const variantSchema = require('./ProductVariant');

const AGE_GROUPS = ['newborn', 'kids', 'teens', 'young-adults', 'adults', 'seniors'];
const GENDERS = ['baby', 'boys', 'girls', 'men', 'women', 'unisex'];

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, required: true },
    brand: { type: String, required: true, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    categorySlug: { type: String, required: true, index: true },
    ageGroup: { type: String, enum: AGE_GROUPS, required: true, index: true },
    gender: { type: String, enum: GENDERS, required: true, index: true },
    fabric: { type: String, required: true, trim: true },
    fit: { type: String, required: true, trim: true },
    careInstructions: { type: String, default: 'Gentle machine wash. Do not bleach.' },
    occasion: { type: String, default: 'Everyday', trim: true },
    season: { type: String, default: 'All Season', trim: true },
    images: {
      type: [String],
      validate: [(arr) => arr.length > 0, 'At least one product image is required'],
    },
    mrp: { type: Number, required: true, min: 0 },
    price: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 90 },
    variants: {
      type: [variantSchema],
      validate: [(arr) => arr.length > 0, 'At least one size/colour variant is required'],
    },
    collections: { type: [String], default: [], index: true },
    tags: { type: [String], default: [], index: true },
    ratingAvg: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0, min: 0 },
    soldCount: { type: Number, default: 0, min: 0 },
    isTrending: { type: Boolean, default: false, index: true },
    isBestSeller: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false, index: true },
    isActive: { type: Boolean, default: true, index: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', brand: 'text' });
productSchema.index({ price: 1 });
productSchema.index({ ratingAvg: -1 });
productSchema.index({ createdAt: -1 });

productSchema.pre('validate', function setSlug(next) {
  if (!this.slug && this.name) this.slug = slugify(this.name);
  next();
});

productSchema.pre('save', function priceRules(next) {
  if (this.price > this.mrp) {
    return next(new Error('Selling price cannot be greater than MRP'));
  }
  this.discountPercent = this.mrp > 0 ? Math.round(((this.mrp - this.price) / this.mrp) * 100) : 0;
  next();
});

productSchema.virtual('totalStock').get(function totalStock() {
  return (this.variants || []).reduce((sum, v) => sum + (v.isActive ? v.stock : 0), 0);
});

productSchema.methods.variantPrice = function variantPrice(variant) {
  return variant?.priceOverride ?? this.price;
};

productSchema.methods.toCardJSON = function toCardJSON() {
  return {
    _id: this._id,
    name: this.name,
    slug: this.slug,
    brand: this.brand,
    price: this.price,
    mrp: this.mrp,
    discountPercent: this.discountPercent,
    ratingAvg: this.ratingAvg,
    ratingCount: this.ratingCount,
    image: this.images?.[0],
    images: this.images,
    ageGroup: this.ageGroup,
    gender: this.gender,
    categorySlug: this.categorySlug,
    sizes: [...new Set((this.variants || []).filter((v) => v.isActive && v.stock > 0).map((v) => v.size))],
    colors: [
      ...new Map(
        (this.variants || [])
          .filter((v) => v.isActive && v.stock > 0)
          .map((v) => [v.color, { name: v.color, hex: v.colorHex }])
      ).values(),
    ],
    inStock: (this.variants || []).some((v) => v.isActive && v.stock > 0),
    isNewArrival: this.isNewArrival,
    isTrending: this.isTrending,
    isBestSeller: this.isBestSeller,
  };
};

productSchema.set('toJSON', { virtuals: true });

const Product = mongoose.model('Product', productSchema);
Product.AGE_GROUPS = AGE_GROUPS;
Product.GENDERS = GENDERS;

module.exports = Product;
