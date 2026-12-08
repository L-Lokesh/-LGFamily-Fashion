const User = require('../models/User');
const Order = require('../models/Order');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const Message = require('../models/Message');
const Subscriber = require('../models/Subscriber');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getDashboard = asyncHandler(async (req, res) => {
  const threshold = Number(process.env.LOW_STOCK_THRESHOLD || 5);

  const start = new Date();
  start.setDate(1);
  start.setMonth(start.getMonth() - 11);
  start.setHours(0, 0, 0, 0);

  const [
    products,
    orders,
    customers,
    categories,
    reviews,
    messages,
    subscribers,
    revenueAgg,
    monthlyRaw,
    recentOrders,
    lowStock,
  ] = await Promise.all([
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    User.countDocuments({ role: 'user' }),
    Category.countDocuments({ isActive: true }),
    Review.countDocuments(),
    Message.countDocuments({ isRead: false }),
    Subscriber.countDocuments({ isActive: true }),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' } } },
      { $group: { _id: null, revenue: { $sum: '$totalPrice' } } },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: 'Cancelled' }, createdAt: { $gte: start } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          sales: { $sum: '$totalPrice' },
          orders: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(6),
    Product.aggregate([
      { $match: { isActive: true } },
      { $unwind: '$variants' },
      { $match: { 'variants.stock': { $lte: threshold } } },
      {
        $project: {
          _id: 1,
          name: 1,
          slug: 1,
          image: { $arrayElemAt: ['$images', 0] },
          variantId: '$variants._id',
          size: '$variants.size',
          color: '$variants.color',
          sku: '$variants.sku',
          stock: '$variants.stock',
        },
      },
      { $sort: { stock: 1 } },
      { $limit: 12 },
    ]),
  ]);

  const months = [];
  const salesMap = new Map(monthlyRaw.map((row) => [row._id, row]));
  for (let i = 0; i < 12; i += 1) {
    const d = new Date(start);
    d.setMonth(start.getMonth() + i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    months.push({
      month: d.toLocaleString('en-IN', { month: 'short' }),
      key,
      sales: salesMap.get(key)?.sales || 0,
      orders: salesMap.get(key)?.orders || 0,
    });
  }

  res.json({
    success: true,
    stats: {
      products,
      orders,
      customers,
      categories,
      reviews,
      unreadMessages: messages,
      subscribers,
      revenue: revenueAgg[0]?.revenue || 0,
    },
    monthlySales: months,
    recentOrders,
    lowStock,
  });
});

const listCustomers = asyncHandler(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
  const filter = { role: 'user' };
  if (req.query.search) {
    const term = String(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 60);
    filter.$or = [{ name: { $regex: term, $options: 'i' } }, { email: { $regex: term, $options: 'i' } }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    User.countDocuments(filter),
  ]);

  const orderStats = await Order.aggregate([
    { $match: { user: { $in: users.map((u) => u._id) }, status: { $ne: 'Cancelled' } } },
    { $group: { _id: '$user', orders: { $sum: 1 }, spent: { $sum: '$totalPrice' } } },
  ]);
  const statMap = new Map(orderStats.map((s) => [String(s._id), s]));

  res.json({
    success: true,
    customers: users.map((u) => ({
      ...u.toSafeJSON(),
      isActive: u.isActive,
      orderCount: statMap.get(String(u._id))?.orders || 0,
      totalSpent: statMap.get(String(u._id))?.spent || 0,
    })),
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const toggleCustomer = asyncHandler(async (req, res) => {
  const user = await User.findOne({ _id: req.params.id, role: 'user' });
  if (!user) throw new ApiError(404, 'Customer not found');
  user.isActive = req.body.isActive !== undefined ? Boolean(req.body.isActive) : !user.isActive;
  await user.save();
  res.json({
    success: true,
    message: user.isActive ? 'Customer account enabled' : 'Customer account disabled',
    user: user.toSafeJSON(),
  });
});

module.exports = { getDashboard, listCustomers, toggleCustomer };
