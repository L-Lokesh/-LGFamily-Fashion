/* Quick end-to-end API smoke test. Requires the API on :8000 and seeded data. */
const BASE = process.env.API_URL || 'http://127.0.0.1:8000';

let cookie = '';

async function call(method, url, body) {
  const res = await fetch(BASE + url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const setCookie = res.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status}: ${text.slice(0, 300)}`);
  return data;
}

async function main() {
  const health = await call('GET', '/api/health');
  console.log('health:', health.message);

  const list = await call('GET', '/api/products?limit=4&sort=popular');
  console.log('products:', list.products.length, 'of', list.pagination.total);

  const detail = await call('GET', `/api/products/${list.products[0].slug}`);
  const product = detail.product;
  const variant = product.variants.find((v) => v.stock > 0);
  console.log('detail:', product.name, 'variants:', product.variants.length);

  const login = await call('POST', '/api/auth/login', {
    email: 'priya.sharma@example.com',
    password: 'Customer@123',
  });
  console.log('login:', login.user.email, 'role:', login.user.role);

  await call('DELETE', '/api/cart');
  const cart = await call('POST', '/api/cart', { productId: product._id, variantId: variant._id, quantity: 2 });
  console.log('cart:', cart.cart.items.length, 'items, total:', cart.cart.summary.totalPrice);

  const address = (await call('GET', '/api/auth/addresses')).addresses[0];
  const order = await call('POST', '/api/orders', {
    shippingAddress: {
      fullName: address.fullName,
      phone: address.phone,
      line1: address.line1,
      line2: address.line2,
      city: address.city,
      state: address.state,
      pincode: address.pincode,
    },
    idempotencyKey: `smoke-${Date.now()}`,
  });
  console.log('order:', order.order.orderNumber, order.order.status, 'total:', order.order.totalPrice);

  const duplicate = await call('POST', '/api/orders', {
    shippingAddress: address,
    idempotencyKey: order.order.idempotencyKey,
  });
  console.log('duplicate protection:', duplicate.duplicate ? 'OK' : 'unexpected');

  const cancel = await call('POST', `/api/orders/${order.order._id}/cancel`);
  console.log('cancel:', cancel.order.status);

  const review = await call('POST', '/api/reviews', {
    productId: product._id,
    rating: 5,
    title: 'Smoke test review',
    comment: 'Created by the automated API smoke test to verify the review flow.',
  });
  console.log('review:', review.review.rating);
  await call('DELETE', `/api/reviews/${review.review._id}`);

  const admin = await call('POST', '/api/auth/login', {
    email: 'admin@generationswear.in',
    password: 'Admin@12345',
  });
  console.log('admin login:', admin.user.email);
  const dashboard = await call('GET', '/api/admin/dashboard');
  console.log('dashboard revenue:', dashboard.stats.revenue, 'orders:', dashboard.stats.orders);
  const adminOrders = await call('GET', '/api/admin/orders?limit=3');
  console.log('admin orders:', adminOrders.orders.length);
  const adminProducts = await call('GET', '/api/admin/products?limit=3');
  console.log('admin products:', adminProducts.products.length);

  const categories = await call('GET', '/api/categories');
  console.log('categories:', categories.categories.length);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
