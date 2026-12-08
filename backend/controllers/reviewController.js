const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getProductReviews = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).select('_id');
  if (!product) throw new ApiError(404, 'Product not found');
  const reviews = await Review.find({ product: product._id, isHidden: false })
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .limit(50);
  res.json({ success: true, reviews });
});

const createReview = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.body.productId, isActive: true });
  if (!product) throw new ApiError(404, 'Product not found');

  const existing = await Review.findOne({ product: product._id, user: req.user._id });
  if (existing) throw new ApiError(409, 'You have already reviewed this product');

  const purchased = await Order.exists({
    user: req.user._id,
    status: 'Delivered',
    'items.product': product._id,
  });

  const review = await Review.create({
    product: product._id,
    user: req.user._id,
    rating: req.body.rating,
    title: req.body.title,
    comment: req.body.comment,
    isVerifiedPurchase: Boolean(purchased),
  });

  await Review.recalculateForProduct(product._id);
  res.status(201).json({ success: true, message: 'Thank you for your review', review });
});

const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findOne({ _id: req.params.id, user: req.user._id });
  if (!review) throw new ApiError(404, 'Review not found');
  if (req.body.rating !== undefined) review.rating = req.body.rating;
  if (req.body.title !== undefined) review.title = req.body.title;
  if (req.body.comment !== undefined) review.comment = req.body.comment;
  await review.save();
  await Review.recalculateForProduct(review.product);
  res.json({ success: true, message: 'Review updated', review });
});

const deleteReview = asyncHandler(async (req, res) => {
  const query = req.user.role === 'admin' ? { _id: req.params.id } : { _id: req.params.id, user: req.user._id };
  const review = await Review.findOneAndDelete(query);
  if (!review) throw new ApiError(404, 'Review not found');
  await Review.recalculateForProduct(review.product);
  res.json({ success: true, message: 'Review deleted' });
});

const adminListReviews = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const [reviews, total] = await Promise.all([
    Review.find()
      .populate('user', 'name email')
      .populate('product', 'name slug')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Review.countDocuments(),
  ]);
  res.json({
    success: true,
    reviews,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const toggleReviewVisibility = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new ApiError(404, 'Review not found');
  review.isHidden = !review.isHidden;
  await review.save();
  await Review.recalculateForProduct(review.product);
  res.json({ success: true, message: review.isHidden ? 'Review hidden' : 'Review published', review });
});

module.exports = {
  getProductReviews,
  createReview,
  updateReview,
  deleteReview,
  adminListReviews,
  toggleReviewVisibility,
};
