/**
 * Removes artefacts created by the Playwright end-to-end runs so the seeded
 * demo data stays pristine between test sessions.
 *
 * Usage: node scripts/cleanup-e2e.js
 */
require('dotenv').config();
const mongoose = require('mongoose');

const Product = require('../models/Product');
const Category = require('../models/Category');
const Message = require('../models/Message');
const Order = require('../models/Order');
const Review = require('../models/Review');

async function main() {
  await mongoose.connect(process.env.MONGO_URI);

  const testOrders = await Order.find({ orderNumber: { $not: /^GW-DEMO-/ } });
  let restoredLines = 0;
  for (const order of testOrders) {
    if (order.status === 'Cancelled') continue;
    for (const item of order.items) {
      const product = await Product.findById(item.product);
      const variant = product?.variants.id(item.variantId);
      if (variant) {
        variant.stock += item.quantity;
        restoredLines += 1;
        await product.save();
      }
    }
  }

  const products = await Product.find({ name: /^Playwright Family Tee/ }).select('_id name');
  const productIds = products.map((product) => product._id);

  const [reviews, orders, categories, messages] = await Promise.all([
    Review.deleteMany({ product: { $in: productIds } }),
    Order.deleteMany({ orderNumber: { $not: /^GW-DEMO-/ } }),
    Category.deleteMany({ name: /^Playwright Category/ }),
    Message.deleteMany({
      $or: [{ email: /^pw-/ }, { message: /Automated smoke test message/ }],
    }),
  ]);

  const removedProducts = await Product.deleteMany({ _id: { $in: productIds } });

  console.log('E2E cleanup complete');
  console.log(`  products:    ${removedProducts.deletedCount}`);
  console.log(`  reviews:     ${reviews.deletedCount}`);
  console.log(`  orders:      ${orders.deletedCount}`);
  console.log(`  stock lines: ${restoredLines}`);
  console.log(`  categories:  ${categories.deletedCount}`);
  console.log(`  messages:    ${messages.deletedCount}`);
}

main()
  .then(() => mongoose.connection.close())
  .catch(async (error) => {
    console.error('Cleanup failed:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  });
