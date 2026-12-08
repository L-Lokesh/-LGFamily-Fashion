const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { buildProductQuery, buildSort, toArray } = require('../utils/productQuery');

const getProducts = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 12));
  const filter = buildProductQuery(req.query);
  const sort = buildSort(req.query.sort);
  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products: products.map((p) => p.toCardJSON()),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
    sort: req.query.sort || 'featured',
  });
});

const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true }).populate(
    'category',
    'name slug group'
  );
  if (!product) throw new ApiError(404, 'That product could not be found');

  const related = await Product.find({
    _id: { $ne: product._id },
    isActive: true,
    $or: [{ ageGroup: product.ageGroup }, { categorySlug: product.categorySlug }],
  })
    .sort({ isBestSeller: -1, ratingAvg: -1 })
    .limit(8);

  res.json({
    success: true,
    product,
    related: related.map((p) => p.toCardJSON()),
  });
});

const getProductReviews = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true }).select('_id');
  if (!product) throw new ApiError(404, 'Product not found');

  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 6));
  const filter = { product: product._id, isHidden: false };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('user', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Review.countDocuments(filter),
  ]);

  res.json({
    success: true,
    reviews: reviews.map((r) => ({
      _id: r._id,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      isVerifiedPurchase: r.isVerifiedPurchase,
      user: { name: r.user?.name || 'Customer' },
      createdAt: r.createdAt,
    })),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const getFilterOptions = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.category) filter.categorySlug = { $in: toArray(req.query.category) };

  const [brands, sizes, colors, fabrics, fits, occasions, seasons, priceStats, categories] =
    await Promise.all([
      Product.distinct('brand', filter),
      Product.distinct('variants.size', filter),
      Product.distinct('variants.color', filter),
      Product.distinct('fabric', filter),
      Product.distinct('fit', filter),
      Product.distinct('occasion', filter),
      Product.distinct('season', filter),
      Product.aggregate([
        { $match: filter },
        { $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' } } },
      ]),
      Category.find({ isActive: true }).sort({ group: 1, sortOrder: 1 }),
    ]);

  const sortAlpha = (arr) => arr.filter(Boolean).sort((a, b) => a.localeCompare(b));

  res.json({
    success: true,
    filters: {
      brands: sortAlpha(brands),
      sizes: sortAlpha(sizes),
      colors: sortAlpha(colors),
      fabrics: sortAlpha(fabrics),
      fits: sortAlpha(fits),
      occasions: sortAlpha(occasions),
      seasons: sortAlpha(seasons),
      priceMin: priceStats[0]?.min || 0,
      priceMax: priceStats[0]?.max || 5000,
    },
    categories: categories.map((c) => ({
      _id: c._id,
      name: c.name,
      slug: c.slug,
      group: c.group,
      image: c.image,
      description: c.description,
    })),
  });
});

module.exports = { getProducts, getProductBySlug, getProductReviews, getFilterOptions };
