const Product = require('../models/Product');
const Category = require('../models/Category');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const uniqueProductSlug = require('../utils/uniqueProductSlug');
const { buildProductQuery, buildSort } = require('../utils/productQuery');

const EDITABLE_FIELDS = [
  'name',
  'description',
  'brand',
  'category',
  'ageGroup',
  'gender',
  'fabric',
  'fit',
  'careInstructions',
  'occasion',
  'season',
  'images',
  'mrp',
  'price',
  'variants',
  'collections',
  'tags',
  'isTrending',
  'isBestSeller',
  'isNewArrival',
  'isActive',
];

function normalizeVariants(input) {
  if (!Array.isArray(input) || input.length === 0) {
    throw new ApiError(422, 'Add at least one size and colour variant');
  }
  const seen = new Set();
  return input.map((variant, index) => {
    const size = String(variant.size || '').trim();
    const color = String(variant.color || '').trim();
    const sku = String(variant.sku || '').trim().toUpperCase();
    const stock = Number(variant.stock);
    if (!size || !color || !sku) {
      throw new ApiError(422, `Variant ${index + 1}: size, colour and SKU are required`);
    }
    if (!Number.isInteger(stock) || stock < 0) {
      throw new ApiError(422, `Variant ${index + 1}: stock must be a whole number of 0 or more`);
    }
    if (seen.has(sku)) throw new ApiError(422, `SKU ${sku} is used twice in this product`);
    seen.add(sku);

    return {
      _id: variant._id,
      size,
      color,
      colorHex: variant.colorHex || '#1C1C1C',
      sku,
      stock,
      priceOverride:
        variant.priceOverride === '' || variant.priceOverride === null || variant.priceOverride === undefined
          ? null
          : Number(variant.priceOverride),
      isActive: variant.isActive !== false,
    };
  });
}

async function assertSkusAvailable(skus, excludeProductId) {
  const query = { 'variants.sku': { $in: skus } };
  if (excludeProductId) query._id = { $ne: excludeProductId };
  const clash = await Product.findOne(query).select('name variants.sku');
  if (clash) {
    const used = clash.variants.find((v) => skus.includes(v.sku));
    throw new ApiError(409, `SKU ${used?.sku || ''} is already used by ${clash.name}`);
  }
}

async function resolveCategory(categoryId) {
  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(422, 'Select a valid category');
  return category;
}

const adminListProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(60, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = buildProductQuery(req.query, { includeInactive: true });

  if (req.query.active === 'true') filter.isActive = true;
  if (req.query.active === 'false') filter.isActive = false;
  if (req.query.lowStock === 'true') {
    const threshold = Number(process.env.LOW_STOCK_THRESHOLD || 5);
    filter.variants = { $elemMatch: { isActive: true, stock: { $lte: threshold } } };
  }

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .sort(buildSort(req.query.sort || 'newest'))
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const adminGetProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name slug');
  if (!product) throw new ApiError(404, 'Product not found');
  res.json({ success: true, product });
});

const createProduct = asyncHandler(async (req, res) => {
  const payload = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) payload[field] = req.body[field];
  }
  if (!payload.name || !payload.description || !payload.brand) {
    throw new ApiError(422, 'Name, description and brand are required');
  }
  if (!payload.category) throw new ApiError(422, 'Category is required');
  if (!Array.isArray(payload.images) || payload.images.length === 0) {
    throw new ApiError(422, 'Add at least one product image');
  }
  payload.variants = normalizeVariants(payload.variants);
  await assertSkusAvailable(payload.variants.map((v) => v.sku));

  const category = await resolveCategory(payload.category);
  payload.categorySlug = category.slug;
  payload.slug = await uniqueProductSlug(req.body.slug || payload.name);

  const product = await Product.create(payload);
  res.status(201).json({ success: true, message: 'Product created', product });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');

  const payload = {};
  for (const field of EDITABLE_FIELDS) {
    if (req.body[field] !== undefined) payload[field] = req.body[field];
  }

  if (payload.variants) {
    payload.variants = normalizeVariants(payload.variants);
    await assertSkusAvailable(payload.variants.map((v) => v.sku), product._id);
  }
  if (payload.images && (!Array.isArray(payload.images) || payload.images.length === 0)) {
    throw new ApiError(422, 'A product needs at least one image');
  }
  if (payload.category) {
    const category = await resolveCategory(payload.category);
    payload.categorySlug = category.slug;
  }
  if (req.body.slug !== undefined || payload.name) {
    payload.slug = await uniqueProductSlug(req.body.slug || payload.name || product.name, product._id);
  }

  Object.assign(product, payload);
  await product.save();
  res.json({ success: true, message: 'Product updated', product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  product.isActive = false;
  product.deletedAt = new Date();
  await product.save();
  res.json({ success: true, message: 'Product archived (soft deleted)', product });
});

const restoreProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  product.isActive = true;
  product.deletedAt = null;
  await product.save();
  res.json({ success: true, message: 'Product restored', product });
});

const updateVariantStock = asyncHandler(async (req, res) => {
  const stock = Number(req.body.stock);
  if (!Number.isInteger(stock) || stock < 0) throw new ApiError(422, 'Stock must be 0 or more');

  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  const variant = product.variants.id(req.params.variantId);
  if (!variant) throw new ApiError(404, 'Variant not found');

  variant.stock = stock;
  await product.save();
  res.json({ success: true, message: `Stock updated for ${variant.sku}`, variant });
});

const uploadProductImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Choose an image to upload');
  res.status(201).json({ success: true, url: `/uploads/products/${req.file.filename}` });
});

module.exports = {
  adminListProducts,
  adminGetProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  restoreProduct,
  updateVariantStock,
  uploadProductImage,
};
