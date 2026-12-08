const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const { calculateTotals } = require('../utils/pricing');

function assertObjectId(value, label) {
  if (!mongoose.isValidObjectId(value)) throw new ApiError(400, `${label} is invalid`);
}

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
}

/** Adds a variant to the cart, validating live stock. `cap` is used while merging guest carts. */
async function addItem(userId, { productId, variantId, quantity = 1 }, { cap = false } = {}) {
  assertObjectId(productId, 'Product');
  assertObjectId(variantId, 'Variant');
  const qty = Math.max(1, Math.min(10, Number(quantity) || 1));

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) throw new ApiError(404, 'Product is no longer available');
  const variant = product.variants.id(variantId);
  if (!variant || !variant.isActive) throw new ApiError(404, 'That size and colour is unavailable');
  if (variant.stock < 1) throw new ApiError(409, 'That size and colour is out of stock');

  const cart = await getOrCreateCart(userId);
  const existing = cart.items.find((item) => String(item.variantId) === String(variantId));
  const nextQty = (existing?.quantity || 0) + qty;
  const allowed = Math.min(variant.stock, 10);

  if (nextQty > allowed) {
    if (!cap) throw new ApiError(409, `Only ${allowed} item(s) available for this size and colour`);
    if (existing) existing.quantity = allowed;
    else cart.items.push({ product: product._id, variantId: variant._id, quantity: allowed });
  } else if (existing) {
    existing.quantity = nextQty;
  } else {
    cart.items.push({ product: product._id, variantId: variant._id, quantity: qty });
  }

  await cart.save();
  return buildCart(userId);
}

/** Returns a display-safe cart, repairing quantities that exceed current stock. */
async function buildCart(userId) {
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) {
    return {
      items: [],
      summary: calculateTotals(0),
      count: 0,
      warnings: [],
    };
  }

  const items = [];
  const warnings = [];
  let changed = false;

  for (const item of cart.items) {
    const product = item.product;
    if (!product || !product.isActive) {
      warnings.push('An item in your cart is no longer available and was removed.');
      item.deleteOne();
      changed = true;
      continue;
    }
    const variant = product.variants.id(item.variantId);
    if (!variant || !variant.isActive || variant.stock < 1) {
      warnings.push(`${product.name} is out of stock and was removed.`);
      item.deleteOne();
      changed = true;
      continue;
    }
    if (item.quantity > variant.stock) {
      item.quantity = Math.min(variant.stock, 10);
      warnings.push(`${product.name} quantity was reduced to the available stock.`);
      changed = true;
    }

    const price = variant.priceOverride ?? product.price;
    items.push({
      key: `${product._id}:${variant._id}`,
      product: product.toCardJSON(),
      variant: {
        _id: variant._id,
        size: variant.size,
        color: variant.color,
        colorHex: variant.colorHex,
        sku: variant.sku,
        stock: variant.stock,
      },
      quantity: item.quantity,
      price,
      mrp: product.mrp,
      lineTotal: price * item.quantity,
    });
  }

  if (changed) await cart.save();

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  return {
    items,
    summary: calculateTotals(subtotal),
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    warnings,
  };
}

module.exports = { addItem, buildCart, getOrCreateCart };
