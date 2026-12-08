/**
 * Integration tests for the public and protected API.
 *
 * These tests run against the seeded local database (a single-node replica set),
 * so start MongoDB and seed before running:
 *
 *   npm run db:start
 *   npm run seed
 *   npm test
 *
 * They are read-only with respect to catalogue data: only GET requests and
 * cookie-based login checks are performed.
 */
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
require('dotenv').config();

const test = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const request = require('supertest');

const app = require('../app');

const CUSTOMER = { email: 'priya.sharma@example.com', password: 'Customer@123' };
const ADMIN = { email: 'admin@generationswear.in', password: 'Admin@12345' };

test.before(async () => {
  await mongoose.connect(process.env.MONGO_URI);
});

test.after(async () => {
  await mongoose.connection.close();
});

test('health endpoint reports the API is running', async () => {
  const res = await request(app).get('/api/health').expect(200);
  assert.equal(res.body.success, true);
  assert.match(res.body.message, /LGFamily Fashion API/);
});

test('product list returns pagination and respects limit', async () => {
  const res = await request(app).get('/api/products?limit=5').expect(200);
  assert.ok(Array.isArray(res.body.products));
  assert.equal(res.body.products.length, 5);
  assert.equal(res.body.pagination.limit, 5);
  assert.ok(res.body.pagination.total >= 60, 'seed should contain at least 60 products');
});

test('product list filters by age group and sort order', async () => {
  const asc = await request(app).get('/api/products?ageGroup=kids&sort=price-asc&limit=8').expect(200);
  assert.ok(asc.body.products.length > 0);
  for (const product of asc.body.products) assert.equal(product.ageGroup, 'kids');

  const prices = asc.body.products.map((product) => product.price);
  const sorted = [...prices].sort((a, b) => a - b);
  assert.deepEqual(prices, sorted);
});

test('product list rejects unknown sort values gracefully', async () => {
  const res = await request(app).get('/api/products?sort=not-a-real-sort').expect(200);
  assert.ok(Array.isArray(res.body.products));
});

test('product detail exposes variants and pricing', async () => {
  const res = await request(app).get('/api/products/family-matching-cotton-tee-kids').expect(200);
  assert.equal(res.body.product.slug, 'family-matching-cotton-tee-kids');
  assert.ok(res.body.product.variants.length > 0);
  assert.ok(res.body.product.price > 0);
});

test('unknown product slug returns 404', async () => {
  const res = await request(app).get('/api/products/definitely-not-a-product').expect(404);
  assert.equal(res.body.success, false);
});

test('filter facets return options and categories', async () => {
  const res = await request(app).get('/api/products/filters').expect(200);
  assert.ok(Array.isArray(res.body.filters.sizes));
  assert.ok(Array.isArray(res.body.filters.colors));
  assert.ok(Array.isArray(res.body.filters.brands));
  assert.ok(typeof res.body.filters.priceMin === 'number');
  assert.ok(typeof res.body.filters.priceMax === 'number');
  assert.ok(Array.isArray(res.body.categories));
  assert.ok(res.body.categories.length >= 28);
});

test('category tree groups age, main and collection categories', async () => {
  const res = await request(app).get('/api/categories').expect(200);
  assert.ok(Array.isArray(res.body.categories));
  assert.ok(res.body.categories.length >= 28);
  const groups = new Set(res.body.categories.map((category) => category.group));
  assert.ok(groups.has('age'));
  assert.ok(groups.has('main'));
  assert.ok(groups.has('collection'));
});

test('customer-only endpoint rejects anonymous requests', async () => {
  await request(app).get('/api/orders/my').expect(401);
  await request(app).get('/api/wishlist').expect(401);
  await request(app).get('/api/auth/me').expect(401);
});

test('admin endpoints are protected', async () => {
  await request(app).get('/api/admin/dashboard').expect(401);
});

test('customer login sets a cookie and can read own profile', async () => {
  const agent = request.agent(app);
  const login = await agent.post('/api/auth/login').send(CUSTOMER).expect(200);
  assert.equal(login.body.user.email, CUSTOMER.email);
  assert.equal(login.body.user.role, 'user');
  assert.equal(login.body.user.password, undefined, 'password must never be returned');

  const me = await agent.get('/api/auth/me').expect(200);
  assert.equal(me.body.user.email, CUSTOMER.email);
});

test('login rejects a wrong password', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: CUSTOMER.email, password: 'wrong-password' })
    .expect(401);
  assert.equal(res.body.success, false);
});

test('login validation rejects malformed payloads', async () => {
  const res = await request(app).post('/api/auth/login').send({ email: 'not-an-email' }).expect(422);
  assert.equal(res.body.success, false);
});

test('admin login can read the dashboard, customer cannot', async () => {
  const admin = request.agent(app);
  const login = await admin.post('/api/auth/login').send(ADMIN).expect(200);
  assert.equal(login.body.user.role, 'admin');

  const dashboard = await admin.get('/api/admin/dashboard').expect(200);
  assert.ok(dashboard.body.stats);
  assert.ok(Array.isArray(dashboard.body.monthlySales));
  assert.ok(Array.isArray(dashboard.body.recentOrders));

  const customer = request.agent(app);
  await customer.post('/api/auth/login').send(CUSTOMER).expect(200);
  await customer.get('/api/admin/dashboard').expect(403);
});
