const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const { calculateTotals, formatOrderNumber } = require('../utils/pricing');

const CANCELLABLE = ['Pending', 'Confirmed', 'Processing'];
const TRANSITIONS = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

function pickAddress(source = {}) {
  return {
    fullName: source.fullName,
    phone: source.phone,
    line1: source.line1,
    line2: source.line2 || '',
    city: source.city,
    state: source.state,
    pincode: source.pincode,
    country: source.country || 'India',
  };
}

const createOrder = asyncHandler(async (req, res) => {
  const { idempotencyKey } = req.body;
  const shippingAddress = pickAddress(req.body.shippingAddress);

  const already = await Order.findOne({ user: req.user._id, idempotencyKey });
  if (already) {
    return res.status(200).json({ success: true, order: already, duplicate: true });
  }

  const session = await mongoose.startSession();
  let order;
  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ user: req.user._id }).session(session);
      if (!cart || cart.items.length === 0) throw new ApiError(400, 'Your bag is empty');

      const productIds = [...new Set(cart.items.map((item) => String(item.product)))];
      const products = await Product.find({ _id: { $in: productIds }, isActive: true }).session(session);
      const productMap = new Map(products.map((p) => [String(p._id), p]));

      const items = [];
      let itemsPrice = 0;

      for (const cartItem of cart.items) {
        const product = productMap.get(String(cartItem.product));
        if (!product) throw new ApiError(409, 'An item in your bag is no longer available');
        const variant = product.variants.id(cartItem.variantId);
        if (!variant || !variant.isActive) {
          throw new ApiError(409, `${product.name}: selected size/colour is unavailable`);
        }
        if (variant.stock < cartItem.quantity) {
          throw new ApiError(
            409,
            `${product.name} (${variant.size}, ${variant.color}) only has ${variant.stock} left`
          );
        }

        const price = variant.priceOverride ?? product.price;
        itemsPrice += price * cartItem.quantity;
        items.push({
          product: product._id,
          variantId: variant._id,
          name: product.name,
          brand: product.brand,
          image: product.images[0],
          size: variant.size,
          color: variant.color,
          sku: variant.sku,
          mrp: product.mrp,
          price,
          quantity: cartItem.quantity,
        });

        const result = await Product.updateOne(
          { _id: product._id, isActive: true },
          {
            $inc: {
              soldCount: cartItem.quantity,
              'variants.$[v].stock': -cartItem.quantity,
            },
          },
          {
            arrayFilters: [
              { 'v._id': variant._id, 'v.stock': { $gte: cartItem.quantity }, 'v.isActive': true },
            ],
            session,
          }
        );
        if (result.modifiedCount !== 1) {
          throw new ApiError(409, `${product.name} just went out of stock. Please review your bag.`);
        }
      }

      const totals = calculateTotals(itemsPrice);

      const [created] = await Order.create(
        [
          {
            orderNumber: formatOrderNumber(),
            user: req.user._id,
            items,
            shippingAddress,
            contactEmail: req.user.email,
            ...totals,
            paymentMethod: 'COD',
            paymentProvider: 'cod',
            paymentStatus: 'Pending',
            status: 'Pending',
            statusHistory: [
              { status: 'Pending', note: 'Order placed with Cash on Delivery', at: new Date() },
            ],
            idempotencyKey,
          },
        ],
        { session }
      );
      order = created;
      await Cart.updateOne({ user: req.user._id }, { items: [] }, { session });
    });
  } catch (error) {
    if (error?.code === 11000) {
      const existing = await Order.findOne({ user: req.user._id, idempotencyKey });
      if (existing) return res.status(200).json({ success: true, order: existing, duplicate: true });
    }
    throw error;
  } finally {
    await session.endSession();
  }

  res.status(201).json({ success: true, message: 'Order placed successfully', order });
});

const myOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 10));
  const filter = { user: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    orders,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const getOrder = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new ApiError(404, 'Order not found');
  const order = await Order.findById(req.params.id);
  if (!order) throw new ApiError(404, 'Order not found');
  if (String(order.user) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new ApiError(403, 'You cannot view this order');
  }
  res.json({ success: true, order });
});

const cancelOrder = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();
  let order;
  try {
    await session.withTransaction(async () => {
      order = await Order.findOne({ _id: req.params.id, user: req.user._id }).session(session);
      if (!order) throw new ApiError(404, 'Order not found');
      if (!CANCELLABLE.includes(order.status)) {
        throw new ApiError(409, `Orders that are ${order.status.toLowerCase()} cannot be cancelled`);
      }

      for (const item of order.items) {
        await Product.updateOne(
          { _id: item.product },
          { $inc: { 'variants.$[v].stock': item.quantity, soldCount: -item.quantity } },
          { arrayFilters: [{ 'v._id': item.variantId }], session }
        );
      }

      order.status = 'Cancelled';
      order.cancelReason = String(req.body.reason || 'Cancelled by customer').slice(0, 300);
      order.cancelledAt = new Date();
      order.statusHistory.push({
        status: 'Cancelled',
        note: order.cancelReason,
        at: new Date(),
      });
      await order.save({ session });
    });
  } finally {
    await session.endSession();
  }
  res.json({ success: true, message: 'Order cancelled and stock restored', order });
});

const adminListOrders = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 15));
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) {
    const term = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 60);
    filter.$or = [
      { orderNumber: { $regex: term, $options: 'i' } },
      { contactEmail: { $regex: term, $options: 'i' } },
      { 'shippingAddress.fullName': { $regex: term, $options: 'i' } },
    ];
  }

  const [orders, total] = await Promise.all([
    Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Order.countDocuments(filter),
  ]);

  res.json({
    success: true,
    orders,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const nextStatus = req.body.status;
  const session = await mongoose.startSession();
  let order;

  try {
    await session.withTransaction(async () => {
      order = await Order.findById(req.params.id).session(session);
      if (!order) throw new ApiError(404, 'Order not found');
      if (order.status === nextStatus) throw new ApiError(400, `Order is already ${nextStatus}`);
      if (!TRANSITIONS[order.status]?.includes(nextStatus)) {
        throw new ApiError(409, `Cannot move an order from ${order.status} to ${nextStatus}`);
      }

      if (nextStatus === 'Cancelled') {
        for (const item of order.items) {
          await Product.updateOne(
            { _id: item.product },
            { $inc: { 'variants.$[v].stock': item.quantity, soldCount: -item.quantity } },
            { arrayFilters: [{ 'v._id': item.variantId }], session }
          );
        }
        order.cancelledAt = new Date();
        order.cancelReason = String(req.body.note || 'Cancelled by administrator').slice(0, 300);
      }
      if (nextStatus === 'Delivered') {
        order.deliveredAt = new Date();
        order.paymentStatus = 'Paid';
      }

      order.status = nextStatus;
      order.statusHistory.push({
        status: nextStatus,
        note: String(req.body.note || `Status updated to ${nextStatus}`).slice(0, 300),
        at: new Date(),
      });
      await order.save({ session });
    });
  } finally {
    await session.endSession();
  }

  res.json({ success: true, message: `Order marked ${nextStatus.toLowerCase()}`, order });
});

module.exports = {
  createOrder,
  myOrders,
  getOrder,
  cancelOrder,
  adminListOrders,
  updateOrderStatus,
  CANCELLABLE,
  TRANSITIONS,
};
