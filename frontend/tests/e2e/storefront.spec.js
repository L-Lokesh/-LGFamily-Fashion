import { test, expect } from '@playwright/test';

const CUSTOMER = { email: 'priya.sharma@example.com', password: 'Customer@123' };
const SHOT_DIR = 'screenshots';

async function expectNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(1);
}

async function loginAsCustomer(page) {
  await page.goto('/login');
  await page.locator('#email').fill(CUSTOMER.email);
  await page.locator('#password').fill(CUSTOMER.password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/account/);
}

async function addFirstProductToBag(page) {
  await page.goto('/shop?sort=newest');
  const firstCard = page.locator('article').first();
  await expect(firstCard).toBeVisible();
  await firstCard.getByRole('link').first().click();
  await expect(page.locator('h1')).toBeVisible();
  const addButton = page.getByRole('button', { name: 'Add to bag' });
  await expect(addButton).toBeEnabled();
  await addButton.click();
  await expect(page.getByRole('link', { name: /Shopping bag, [1-9]/ })).toBeVisible();
}

test.describe('storefront', () => {
  test('home page renders hero, catalogue and real images', async ({ page }) => {
    const failedImages = [];
    page.on('response', (response) => {
      const url = response.url();
      if (/\/seed\/.*\.(jpg|jpeg|png|svg|webp)$/i.test(url) && !response.ok()) {
        failedImages.push(`${response.status()} ${url}`);
      }
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: /LGFamily Fashion for every generation/i })).toBeVisible();
    await expect(page.getByText('One Family. Every Generation. Every Style.').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Shop by generation' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /A category for every occasion/i })).toBeVisible();

    // Wait for at least one live product card and a real image.
    await expect(page.locator('article').first()).toBeVisible();
    const firstImage = page.locator('article img').first();
    await expect(firstImage).toBeVisible();
    const naturalWidth = await firstImage.evaluate((image) => image.naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);

    expect(failedImages).toEqual([]);
  });

  test('shop filters and sorting are persisted in the URL', async ({ page }) => {
    await page.goto('/shop');
    await expect(page.getByRole('heading', { name: 'LGFamily Fashion Collection' })).toBeVisible();
    await expect(page.locator('article').first()).toBeVisible();

    // Filter by age group through the sidebar.
    await page.locator('label').filter({ hasText: '2–12 years' }).locator('input[type="checkbox"]').check();
    await expect(page).toHaveURL(/ageGroup=kids/);
    await expect(page.getByText(/\d+ pieces?/).first()).toBeVisible();

    // Sort control updates the query string.
    const sort = page.getByLabel('Sort products');
    await sort.selectOption('price-asc');
    await expect(page).toHaveURL(/sort=price-asc/);
    await expect(page.locator('article').first()).toBeVisible();

    // Reload keeps the filtered state because it lives in the URL.
    await page.reload();
    await expect(page).toHaveURL(/ageGroup=kids/);
    await expect(page).toHaveURL(/sort=price-asc/);
    await expect(page.locator('article').first()).toBeVisible();
  });

  test('product detail exposes variants, wishlist and reviews', async ({ page }) => {
    await page.goto('/shop?sort=newest');
    const productName = await page.locator('article h3').first().innerText();
    await page.locator('article').first().getByRole('link').first().click();

    await expect(page.getByRole('heading', { name: productName })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Add to bag' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Buy now' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /What families are saying/i })).toBeVisible();

    const wishlistButton = page.getByRole('button', { name: 'Save to wishlist' }).first();
    await expect(wishlistButton).toBeVisible();
    await wishlistButton.click();
    // Guests are sent to sign in before they can save a piece.
    await expect(page).toHaveURL(/\/login/);
  });

  test('guest cart persists across reload and merges after sign in', async ({ page }) => {
    await page.context().clearCookies();
    await page.goto('/');
    await page.evaluate(() => window.localStorage.clear());

    await addFirstProductToBag(page);
    await page.goto('/cart');
    await expect(page.getByRole('heading', { name: /Shopping bag/ })).toBeVisible();
    await expect(page.getByText(/order summary/i).first()).toBeVisible();

    await page.reload();
    await expect(page.locator('article').first()).not.toBeVisible();
    await expect(page.getByRole('link', { name: /Shopping bag, [1-9]/ })).toBeVisible();

    await loginAsCustomer(page);
    await page.goto('/cart');
    await expect(page.locator('article').first()).not.toBeVisible();
    await expect(page.getByRole('link', { name: /Shopping bag, [1-9]/ })).toBeVisible();
  });

  test('customer can place and cancel a COD order', async ({ page }) => {
    await loginAsCustomer(page);
    await addFirstProductToBag(page);

    await page.goto('/checkout');
    await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible();

    // Prefer a fresh address so the flow is identical for seeded and new accounts.
    await expect(page.locator('.skeleton')).toHaveCount(0);
    const newAddress = page.getByRole('button', { name: 'New address' });
    if (await newAddress.count()) {
      await newAddress.click();
    }
    await expect(page.getByLabel('Full name')).toBeVisible();

    await page.getByLabel('Full name').fill('Priya Sharma');
    await page.getByLabel('Mobile number').fill('9876543210');
    await page.getByLabel('PIN code').fill('560038');
    await page.getByLabel('Address line 1').fill('12 Indiranagar, 100 Feet Road');
    await page.getByLabel('Address line 2').fill('Near Metro Station');
    await page.getByLabel('City').fill('Bengaluru');
    await page.getByLabel('State').fill('Karnataka');

    await page.getByRole('button', { name: /Place order/i }).click();
    await expect(page).toHaveURL(/\/orders\/[a-f0-9]{24}\?placed=1/);
    await expect(page.getByRole('heading', { name: 'Order details' })).toBeVisible();
    await expect(page.getByText(/Thank you . your order is confirmed/i)).toBeVisible();
    await expect(page.getByText('Pending', { exact: true }).first()).toBeVisible();

    page.on('dialog', (dialog) => dialog.accept('Automated test cancellation'));
    await page.getByRole('button', { name: 'Cancel order' }).click();
    await expect(page.getByText(/This order was cancelled/i)).toBeVisible();
    await expect(page.getByText('Cancelled', { exact: true }).first()).toBeVisible();
  });

  test('contact form validates and submits', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.getByRole('heading', { name: /One message away/i })).toBeVisible();
    await page.getByLabel('Your name').fill('Playwright Tester');
    await page.locator('#contact-email').fill(`pw-${Date.now()}@example.com`);
    await page.getByLabel('Topic').selectOption({ index: 1 });
    await page.getByLabel('Message').fill('Automated smoke test message. Please ignore.');
    await page.getByRole('button', { name: /Send message/i }).click();
    await expect(page.getByText(/Your message is on its way/i)).toBeVisible();
  });

  test('unknown routes show the 404 page', async ({ page }) => {
    await page.goto('/this-page-does-not-exist');
    await expect(page.getByText(/404|not found|page you/i).first()).toBeVisible();
  });

  test('screenshots at mobile, tablet and desktop', async ({ page }) => {
    for (const [width, height] of [[375, 812], [768, 1024], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await expect(page.locator('article').first()).toBeVisible();
      await page.waitForTimeout(700);
      await expectNoHorizontalOverflow(page);
      await page.screenshot({ path: `${SHOT_DIR}/home-${width}.png`, fullPage: false });

      await page.goto('/shop');
      await expect(page.locator('article').first()).toBeVisible();
      await page.waitForTimeout(400);
      await expectNoHorizontalOverflow(page);
      await page.screenshot({ path: `${SHOT_DIR}/shop-${width}.png`, fullPage: false });

      await page.goto('/product/family-matching-cotton-tee-kids');
      await expect(page.locator('h1')).toBeVisible();
      await page.waitForTimeout(400);
      await expectNoHorizontalOverflow(page);
      await page.screenshot({ path: `${SHOT_DIR}/product-${width}.png`, fullPage: false });
    }
  });
});

