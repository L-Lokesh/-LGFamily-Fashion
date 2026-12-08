const Product = require('../models/Product');

function escapeRegex(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toArray(value) {
  if (value === undefined || value === null || value === '') return [];
  return (Array.isArray(value) ? value : String(value).split(',')).map((v) => String(v).trim()).filter(Boolean);
}

/**
 * Builds a MongoDB filter from storefront query parameters.
 * All filtering happens on the server, and the frontend mirrors it in the URL.
 */
function buildProductQuery(query = {}, { includeInactive = false } = {}) {
  const filter = includeInactive ? {} : { isActive: true };

  if (query.search && String(query.search).trim()) {
    const term = escapeRegex(String(query.search).trim().slice(0, 80));
    filter.$or = [
      { name: { $regex: term, $options: 'i' } },
      { brand: { $regex: term, $options: 'i' } },
      { description: { $regex: term, $options: 'i' } },
      { tags: { $regex: term, $options: 'i' } },
    ];
  }

  if (query.category) filter.categorySlug = { $in: toArray(query.category) };
  if (query.ageGroup) filter.ageGroup = { $in: toArray(query.ageGroup).filter((v) => Product.AGE_GROUPS.includes(v)) };
  if (query.gender) filter.gender = { $in: toArray(query.gender).filter((v) => Product.GENDERS.includes(v)) };
  if (query.brand) filter.brand = { $in: toArray(query.brand) };
  if (query.fabric) filter.fabric = { $in: toArray(query.fabric) };
  if (query.fit) filter.fit = { $in: toArray(query.fit) };
  if (query.occasion) filter.occasion = { $in: toArray(query.occasion) };
  if (query.season) filter.season = { $in: toArray(query.season) };
  if (query.collection) filter.collections = { $in: toArray(query.collection) };
  if (query.tag) filter.tags = { $in: toArray(query.tag) };
  if (query.isTrending === 'true') filter.isTrending = true;
  if (query.isBestSeller === 'true') filter.isBestSeller = true;
  if (query.isNewArrival === 'true') filter.isNewArrival = true;

  const sizes = toArray(query.size);
  const colors = toArray(query.color);
  if (sizes.length && colors.length) {
    filter.variants = {
      $elemMatch: {
        isActive: true,
        stock: { $gt: 0 },
        size: { $in: sizes },
        color: { $in: colors },
      },
    };
  } else if (sizes.length) {
    filter.variants = { $elemMatch: { isActive: true, stock: { $gt: 0 }, size: { $in: sizes } } };
  } else if (colors.length) {
    filter.variants = { $elemMatch: { isActive: true, stock: { $gt: 0 }, color: { $in: colors } } };
  } else if (query.inStock === 'true') {
    filter.variants = { $elemMatch: { isActive: true, stock: { $gt: 0 } } };
  }

  const minPrice = Number(query.minPrice);
  const maxPrice = Number(query.maxPrice);
  if (Number.isFinite(minPrice) || Number.isFinite(maxPrice)) {
    filter.price = {};
    if (Number.isFinite(minPrice) && minPrice >= 0) filter.price.$gte = minPrice;
    if (Number.isFinite(maxPrice) && maxPrice > 0) filter.price.$lte = maxPrice;
    if (!Object.keys(filter.price).length) delete filter.price;
  }

  const minDiscount = Number(query.minDiscount);
  if (Number.isFinite(minDiscount) && minDiscount > 0) filter.discountPercent = { $gte: minDiscount };

  const minRating = Number(query.rating);
  if (Number.isFinite(minRating) && minRating > 0) filter.ratingAvg = { $gte: minRating };

  return filter;
}

function buildSort(sort) {
  switch (sort) {
    case 'price-asc':
      return { price: 1, createdAt: -1 };
    case 'price-desc':
      return { price: -1, createdAt: -1 };
    case 'newest':
      return { createdAt: -1 };
    case 'best-selling':
      return { soldCount: -1, ratingAvg: -1 };
    case 'rating':
      return { ratingAvg: -1, ratingCount: -1 };
    case 'popularity':
      return { soldCount: -1, ratingAvg: -1, ratingCount: -1 };
    case 'discount':
      return { discountPercent: -1, createdAt: -1 };
    default:
      return { isTrending: -1, createdAt: -1 };
  }
}

module.exports = { buildProductQuery, buildSort, toArray, escapeRegex };
