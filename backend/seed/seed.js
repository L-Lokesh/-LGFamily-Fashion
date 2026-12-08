/* Idempotent demo seed. Existing records are never deleted or overwritten. */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const connectDB = require('../config/db');
const User = require('../models/User');
const Address = require('../models/Address');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Review = require('../models/Review');
const Wishlist = require('../models/Wishlist');
const Cart = require('../models/Cart');
const Message = require('../models/Message');
const Subscriber = require('../models/Subscriber');
const { buildProducts, buildCategories } = require('./catalogData');
const { calculateTotals, formatOrderNumber } = require('../utils/pricing');

const MANIFEST_PATH = path.join(__dirname, 'image-manifest.json');
const CUSTOMER_PASSWORD = 'Customer@123';

const CUSTOMERS = [
  { name: 'Priya Sharma', email: 'priya.sharma@example.com', phone: '9876501234' },
  { name: 'Arjun Mehta', email: 'arjun.mehta@example.com', phone: '9876502345' },
  { name: 'Neha Iyer', email: 'neha.iyer@example.com', phone: '9876503456' },
  { name: 'Rohan Kapoor', email: 'rohan.kapoor@example.com', phone: '9876504567' },
  { name: 'Meera Nair', email: 'meera.nair@example.com', phone: '9876505678' },
  { name: 'Vikram Singh', email: 'vikram.singh@example.com', phone: '9876506789' },
];

const ADDRESSES = {
  'priya.sharma@example.com': {
    fullName: 'Priya Sharma',
    phone: '9876501234',
    line1: '12, Rose Villa, Linking Road',
    line2: 'Bandra West',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '400050',
  },
  'arjun.mehta@example.com': {
    fullName: 'Arjun Mehta',
    phone: '9876502345',
    line1: '44, Palm Grove Apartments',
    line2: 'Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
  },
  'neha.iyer@example.com': {
    fullName: 'Neha Iyer',
    phone: '9876503456',
    line1: '8, Lakeview Residency',
    line2: 'Adyar',
    city: 'Chennai',
    state: 'Tamil Nadu',
    pincode: '600020',
  },
  'rohan.kapoor@example.com': {
    fullName: 'Rohan Kapoor',
    phone: '9876504567',
    line1: '21, Green Park Extension',
    line2: '',
    city: 'New Delhi',
    state: 'Delhi',
    pincode: '110016',
  },
  'meera.nair@example.com': {
    fullName: 'Meera Nair',
    phone: '9876505678',
    line1: '5, Heritage Lane',
    line2: 'Fort Kochi',
    city: 'Kochi',
    state: 'Kerala',
    pincode: '682001',
  },
  'vikram.singh@example.com': {
    fullName: 'Vikram Singh',
    phone: '9876506789',
    line1: '17, Lake Road',
    line2: 'Civil Lines',
    city: 'Jaipur',
    state: 'Rajasthan',
    pincode: '302006',
  },
};

// Demo orders illustrate the customer and admin dashboards. They do not alter stock.
const DEMO_ORDERS = [
  { orderNumber: 'GW-DEMO-1001', email: 'priya.sharma@example.com', status: 'Delivered', monthsAgo: 6, items: [43, 44] },
  { orderNumber: 'GW-DEMO-1002', email: 'arjun.mehta@example.com', status: 'Shipped', monthsAgo: 2, items: [37, 39] },
  { orderNumber: 'GW-DEMO-1003', email: 'neha.iyer@example.com', status: 'Processing', monthsAgo: 1, items: [55] },
  { orderNumber: 'GW-DEMO-1004', email: 'rohan.kapoor@example.com', status: 'Pending', monthsAgo: 0, items: [25, 27] },
  { orderNumber: 'GW-DEMO-1005', email: 'meera.nair@example.com', status: 'Delivered', monthsAgo: 4, items: [67, 70] },
  { orderNumber: 'GW-DEMO-1006', email: 'vikram.singh@example.com', status: 'Delivered', monthsAgo: 3, items: [61, 62] },
];

const REVIEW_TITLES = [
  'Beautiful quality',
  'Perfect for the whole family',
  'Soft and well made',
  'Exactly as pictured',
  'Lovely everyday piece',
  'Great fit and finish',
  'Worth every rupee',
  'My new favourite',
];

const REVIEW_COMMENTS = [
  'The fabric feels premium and the stitching is neat. It washed well without losing shape.',
  'Ordered this for a family function and received so many compliments. True to size and comfortable.',
  'Lovely colour in person and very gentle on the skin. Delivery was quick and nicely packed.',
  'A thoughtful everyday piece. The fit is relaxed without looking oversized.',
  'Good quality for the price. I would happily order another colour.',
  'The detailing is beautiful and it feels much more expensive than it is.',
  'Bought this for my mother and she finds it very easy to wear. Soft, light and comfortable.',
  'The size guide was accurate and the material is breathable even in warm weather.',
];

function loadManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    console.warn('No image manifest found. Run "node seed/fetchImages.js" for real photos. Using fallbacks.');
    return { groups: {} };
  }
  return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
}

function dateMonthsAgo(months, day = 8) {
  const date = new Date();
  date.setMonth(date.getMonth() - months);
  date.setDate(day);
  date.setHours(11, 30, 0, 0);
  if (date > new Date()) date.setMonth(date.getMonth() - 1);
  return date;
}

function statusHistoryFor(status, startDate, note) {
  const flow = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];
  const count = flow.indexOf(status) + 1;
  const history = [];
  for (let i = 0; i < Math.max(1, count); i += 1) {
    const at = new Date(startDate);
    at.setDate(at.getDate() + i);
    history.push({
      status: flow[i] || status,
      note: i === 0 ? note || 'Order placed with Cash on Delivery' : `Status updated to ${flow[i]}`,
      at,
    });
  }
  return history;
}

async function seed() {
  await connectDB();
  const manifest = loadManifest();

  console.log('\nSeeding categories...');
  const categories = buildCategories(manifest);
  for (const category of categories) {
    await Category.updateOne({ slug: category.slug }, { $setOnInsert: category }, { upsert: true });
  }
  const categoryDocs = await Category.find();
  const categoryMap = new Map(categoryDocs.map((category) => [category.slug, category]));

  console.log('Seeding products, variants and stock...');
  const generatedProducts = buildProducts(manifest);
  for (const product of generatedProducts) {
    const category = categoryMap.get(product.categorySlug);
    if (!category) throw new Error(`Missing category ${product.categorySlug}`);
    await Product.updateOne(
      { slug: product.slug },
      { $setOnInsert: { ...product, category: category._id } },
      { upsert: true }
    );
  }
  const productDocs = await Product.find({
    slug: { $in: generatedProducts.map((product) => product.slug) },
  });
  const productBySlug = new Map(productDocs.map((product) => [product.slug, product]));
  const productList = generatedProducts.map((product) => productBySlug.get(product.slug));

  console.log('Seeding demo users and addresses...');
  let admin = await User.findOne({ email: process.env.ADMIN_EMAIL.toLowerCase() });
  if (!admin) {
    admin = await User.create({
      name: process.env.ADMIN_NAME || 'LGFamily Fashion Admin',
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD || 'Admin@12345',
      role: 'admin',
    });
    console.log(`  admin created: ${admin.email}`);
  } else {
    if (admin.role !== 'admin') {
      admin.role = 'admin';
      await admin.save();
    }
    console.log(`  admin exists: ${admin.email} (password unchanged)`);
  }

  const customerDocs = {};
  for (const customer of CUSTOMERS) {
    let user = await User.findOne({ email: customer.email });
    if (!user) {
      user = await User.create({ ...customer, password: CUSTOMER_PASSWORD });
    }
    customerDocs[customer.email] = user;

    const addressData = ADDRESSES[customer.email];
    if (addressData) {
      const address = await Address.findOne({ user: user._id, pincode: addressData.pincode });
      if (!address) await Address.create({ ...addressData, user: user._id, isDefault: true });
    }
  }

  console.log('Seeding demo orders...');
  const deliveredProductsByUser = new Map();
  for (const demo of DEMO_ORDERS) {
    const existing = await Order.findOne({ orderNumber: demo.orderNumber });
    const customer = customerDocs[demo.email];
    const address = ADDRESSES[demo.email];
    if (!customer || !address) continue;
    if (demo.status === 'Delivered') {
      const set = deliveredProductsByUser.get(demo.email) || new Set();
      for (const index of demo.items) {
        const product = productList[index - 1];
        if (product) set.add(String(product._id));
      }
      deliveredProductsByUser.set(demo.email, set);
    }

    if (existing) continue;

    const items = [];
    let itemsPrice = 0;
    for (const index of demo.items) {
      const product = productList[index - 1];
      if (!product) throw new Error(`Demo order refers to missing product #${index}`);
      const variant = product.variants.find((v) => v.isActive && v.stock > 0) || product.variants[0];
      const price = variant.priceOverride ?? product.price;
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
        quantity: 1,
      });
      itemsPrice += price;
    }
    const totals = calculateTotals(itemsPrice);
    const createdAt = dateMonthsAgo(demo.monthsAgo, 8 + (demo.items[0] % 15));
    const history = statusHistoryFor(demo.status, createdAt);
    const order = {
      orderNumber: demo.orderNumber,
      user: customer._id,
      items,
      shippingAddress: address,
      contactEmail: demo.email,
      ...totals,
      paymentMethod: 'COD',
      paymentProvider: 'cod',
      paymentStatus: demo.status === 'Delivered' ? 'Paid' : 'Pending',
      status: demo.status,
      statusHistory: history,
      idempotencyKey: `seed-${demo.orderNumber.toLowerCase()}`,
      deliveredAt: demo.status === 'Delivered' ? history[history.length - 1].at : null,
      createdAt,
      updatedAt: createdAt,
    };
    const created = await Order.create(order);
    // Keep demo orders spread across months for the dashboard chart.
    await Order.updateOne(
      { _id: created._id },
      { $set: { createdAt, updatedAt: createdAt } },
      { timestamps: false }
    );
  }

  console.log('Seeding customer reviews...');
  const reviewOps = [];
  generatedProducts.forEach((generated, index) => {
    const product = productBySlug.get(generated.slug);
    if (!product) return;
    const count = 2 + (index % 3);
    for (let j = 0; j < count; j += 1) {
      const customer = CUSTOMERS[(index + j) % CUSTOMERS.length];
      const user = customerDocs[customer.email];
      if (!user) continue;
      const rating = j === 0 && index % 7 === 0 ? 3 : (index + j) % 6 === 0 ? 4 : 5;
      const verified = deliveredProductsByUser.get(customer.email)?.has(String(product._id)) || false;
      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - ((index * 3 + j * 11) % 150));
      reviewOps.push({
        updateOne: {
          filter: { product: product._id, user: user._id },
          update: {
            $setOnInsert: {
              product: product._id,
              user: user._id,
              rating,
              title: REVIEW_TITLES[(index + j) % REVIEW_TITLES.length],
              comment: REVIEW_COMMENTS[(index * 2 + j) % REVIEW_COMMENTS.length],
              isVerifiedPurchase: verified,
              isHidden: false,
              createdAt,
              updatedAt: createdAt,
            },
          },
          upsert: true,
        },
      });
    }
  });
  if (reviewOps.length) await Review.bulkWrite(reviewOps, { timestamps: false });

  const reviewStats = await Review.aggregate([
    { $match: { isHidden: false } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const ratingOps = reviewStats.map((row) => ({
    updateOne: {
      filter: { _id: row._id },
      update: {
        $set: { ratingAvg: Math.round(row.avg * 10) / 10, ratingCount: row.count },
      },
    },
  }));
  if (ratingOps.length) await Product.bulkWrite(ratingOps);

  console.log('Seeding wishlist, cart and store messages...');
  const priya = customerDocs['priya.sharma@example.com'];
  if (priya) {
    const wishProducts = [productList[0], productList[44], productList[64], productList[24]].filter(Boolean);
    await Wishlist.updateOne(
      { user: priya._id },
      { $addToSet: { products: { $each: wishProducts.map((p) => p._id) } } },
      { upsert: true }
    );
  }

  const arjun = customerDocs['arjun.mehta@example.com'];
  if (arjun) {
    const existingCart = await Cart.findOne({ user: arjun._id });
    if (!existingCart) {
      const items = [productList[37], productList[39]]
        .filter(Boolean)
        .map((product) => {
          const variant = product.variants.find((v) => v.isActive && v.stock > 0) || product.variants[0];
          return { product: product._id, variantId: variant._id, quantity: 1 };
        });
      await Cart.create({ user: arjun._id, items });
    }
  }

  await Message.updateOne(
    { email: 'ananya.rao@example.com', subject: 'Family matching outfits for a wedding' },
    {
      $setOnInsert: {
        name: 'Ananya Rao',
        email: 'ananya.rao@example.com',
        phone: '9812345678',
        subject: 'Family matching outfits for a wedding',
        message:
          'Hello, we are looking for coordinated outfits for a family of seven, including a toddler and grandparents. Could you help us choose sizes and colours?',
        isRead: false,
      },
    },
    { upsert: true }
  );
  await Message.updateOne(
    { email: 'dev.patel@example.com', subject: 'Exchange for a senior collection kurta' },
    {
      $setOnInsert: {
        name: 'Dev Patel',
        email: 'dev.patel@example.com',
        phone: '9823456781',
        subject: 'Exchange for a senior collection kurta',
        message: 'The kurta fits well but I would like a larger size. What is the exchange process?',
        isRead: true,
      },
    },
    { upsert: true }
  );

  for (const email of ['anjali@example.com', 'kabir@example.com', 'shreya@example.com']) {
    await Subscriber.updateOne({ email }, { $setOnInsert: { email, isActive: true, source: 'seed' } }, { upsert: true });
  }

  const counts = {
    categories: await Category.countDocuments(),
    products: await Product.countDocuments(),
    activeProducts: await Product.countDocuments({ isActive: true }),
    variants: (await Product.find().select('variants')).reduce((sum, p) => sum + p.variants.length, 0),
    customers: await User.countDocuments({ role: 'user' }),
    orders: await Order.countDocuments(),
    reviews: await Review.countDocuments(),
    subscribers: await Subscriber.countDocuments(),
    messages: await Message.countDocuments(),
  };

  console.log('\nSeed complete:');
  console.log(`  categories: ${counts.categories}`);
  console.log(`  products: ${counts.products} (${counts.activeProducts} active)`);
  console.log(`  variants: ${counts.variants}`);
  console.log(`  customers: ${counts.customers}`);
  console.log(`  orders: ${counts.orders}`);
  console.log(`  reviews: ${counts.reviews}`);
  console.log(`  messages: ${counts.messages}`);
  console.log(`  subscribers: ${counts.subscribers}`);
  console.log('\nDemo logins:');
  console.log(`  Admin:    ${process.env.ADMIN_EMAIL} / ${process.env.ADMIN_PASSWORD}`);
  console.log(`  Customer: priya.sharma@example.com / ${CUSTOMER_PASSWORD}`);
  console.log('\nRe-running this seed is safe; it only inserts missing records.');
}

seed()
  .then(async () => {
    await mongoose.connection.close();
    process.exit(0);
  })
  .catch(async (error) => {
    console.error('\nSeed failed:', error);
    await mongoose.connection.close();
    process.exit(1);
  });
