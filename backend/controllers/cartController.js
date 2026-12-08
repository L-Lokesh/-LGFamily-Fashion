const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { addItem, buildCart, getOrCreateCart } = require('../services/cartService');

const getCart = asyncHandler(async (req, res) => {
  const cart = await buildCart(req.user._id);
  res.json({ success: true, cart });
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, variantId, quantity } = req.body;
  const cart = await addItem(req.user._id, { productId, variantId, quantity });
  res.status(201).json({ success: true, message: 'Item added to bag', cart });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (!Number.isFinite(quantity) || quantity < 0 || quantity > 10) {
    throw new ApiError(422, 'Quantity must be between 0 and 10');
  }
  const cartDoc = await getOrCreateCart(req.user._id);
  const item = cartDoc.items.find((entry) => String(entry.variantId) === String(req.params.variantId));
  if (!item) throw new ApiError(404, 'That item is not in your bag');

  if (quantity === 0) {
    item.deleteOne();
    await cartDoc.save();
    return res.json({ success: true, message: 'Item removed', cart: await buildCart(req.user._id) });
  }

  const product = await Product.findOne({ _id: item.product, isActive: true });
  const variant = product?.variants.id(item.variantId);
  if (!product || !variant || !variant.isActive || variant.stock < 1) {
    throw new ApiError(409, 'This item is out of stock');
  }
  if (quantity > variant.stock) {
    throw new ApiError(409, `Only ${variant.stock} item(s) available`);
  }

  item.quantity = quantity;
  await cartDoc.save();
  res.json({ success: true, message: 'Bag updated', cart: await buildCart(req.user._id) });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const cartDoc = await Cart.findOne({ user: req.user._id });
  if (!cartDoc) return res.json({ success: true, cart: await buildCart(req.user._id) });
  cartDoc.items = cartDoc.items.filter((item) => String(item.variantId) !== String(req.params.variantId));
  await cartDoc.save();
  res.json({ success: true, message: 'Item removed', cart: await buildCart(req.user._id) });
});

const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }, { upsert: true });
  res.json({ success: true, message: 'Bag cleared', cart: await buildCart(req.user._id) });
});

const mergeCart = asyncHandler(async (req, res) => {
  const guestItems = Array.isArray(req.body.items) ? req.body.items.slice(0, 30) : [];
  let merged = 0;
  for (const item of guestItems) {
    try {
      await addItem(
        req.user._id,
        { productId: item.productId, variantId: item.variantId, quantity: item.quantity },
        { cap: true }
      );
      merged += 1;
    } catch {
      // Skip unavailable guest lines; they are reported through the returned cart.
    }
  }
  res.json({
    success: true,
    message: merged ? 'Your guest bag has been merged' : 'Your bag is ready',
    merged,
    cart: await buildCart(req.user._id),
  });
});

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart, mergeCart };
