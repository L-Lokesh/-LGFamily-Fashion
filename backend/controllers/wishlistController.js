const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { addItem } = require('../services/cartService');

async function getWishlistDoc(userId) {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) wishlist = await Wishlist.create({ user: userId, products: [] });
  return wishlist;
}

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products');
  const products = (wishlist?.products || [])
    .filter((p) => p && p.isActive)
    .map((p) => p.toCardJSON());
  res.json({ success: true, products });
});

const addToWishlist = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.body.productId, isActive: true });
  if (!product) throw new ApiError(404, 'Product not found');

  const wishlist = await getWishlistDoc(req.user._id);
  if (!wishlist.products.some((id) => String(id) === String(product._id))) {
    wishlist.products.push(product._id);
    await wishlist.save();
  }
  res.status(201).json({ success: true, message: 'Saved to wishlist', count: wishlist.products.length });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getWishlistDoc(req.user._id);
  wishlist.products = wishlist.products.filter((id) => String(id) !== String(req.params.productId));
  await wishlist.save();
  res.json({ success: true, message: 'Removed from wishlist', count: wishlist.products.length });
});

const moveToCart = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.productId, isActive: true });
  if (!product) throw new ApiError(404, 'Product not found');

  let variant = null;
  if (req.body.variantId) variant = product.variants.id(req.body.variantId);
  if (!variant || !variant.isActive || variant.stock < 1) {
    variant = product.variants.find((v) => v.isActive && v.stock > 0);
  }
  if (!variant) throw new ApiError(409, 'This product is out of stock');

  const cart = await addItem(req.user._id, {
    productId: product._id,
    variantId: variant._id,
    quantity: req.body.quantity || 1,
  });

  const wishlist = await getWishlistDoc(req.user._id);
  wishlist.products = wishlist.products.filter((id) => String(id) !== String(product._id));
  await wishlist.save();

  res.json({ success: true, message: 'Moved to bag', cart });
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist, moveToCart };
