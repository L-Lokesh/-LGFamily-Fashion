import { test, expect } from '@playwright/test';

const ADMIN = { email: 'admin@generationswear.in', password: 'Admin@12345' };
const SHOT_DIR = 'screenshots';

async function expectNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(1);
}

async function loginAsAdmin(page) {
  await page.goto('/login');
  await page.locator('#email').fill(ADMIN.email);
  await page.locator('#password').fill(ADMIN.password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
}

test.describe('admin', () => {
  test('dashboard shows live stats, revenue chart and recent orders', async ({ page }) => {
    await loginAsAdmin(page);

    await expect(page.getByText('Revenue (net)')).toBeVisible();
    await expect(page.getByText('Customers', { exact: true }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Recent orders' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Low stock' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Add product' })).toBeVisible();

    // Recharts renders an SVG for the sales area chart.
    await expect(page.locator('svg.recharts-surface')).toBeVisible();

    // Low stock links into the filtered product list.
    await expect(page.getByRole('link', { name: 'View all' })).toHaveAttribute('href', /lowStock=true/);

    // Recent orders table has at least one seeded order.
    await expect(page.getByText(/^GW-\d+/).first()).toBeVisible();
  });

  test('product create, edit and archive round trip', async ({ page }) => {
    await loginAsAdmin(page);
    const stamp = Date.now();
    const name = `Playwright Family Tee ${stamp}`;
    const editedName = `${name} Edited`;
    const sku = `PW-${stamp}`;

    await page.goto('/admin/products');
    await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
    await page.getByRole('link', { name: 'New product' }).click();
    await expect(page.getByRole('heading', { name: 'New product' })).toBeVisible();

    await page.getByLabel('Product name').fill(name);
    await page.getByLabel('Category').selectOption({ index: 1 });
    await page.getByLabel('Age group').selectOption('kids');
    await page.getByLabel('Wearer').selectOption('unisex');
    await page.getByLabel('Description').fill('Automated test product. Soft cotton everyday tee.');
    await page.getByLabel('Fabric').fill('100% Cotton');
    await page.getByLabel('MRP (₹)').fill('999');
    await page.getByLabel('Selling price (₹)').fill('799');

    await page.getByLabel('Image URL').fill('/seed/kids-1.jpg');
    await page.getByLabel('Image URL').locator('..').getByRole('button', { name: 'Add', exact: true }).click();
    await expect(page.locator('img[src*="kids-1.jpg"]').first()).toBeVisible();
    await expect(page.getByLabel('Image URL')).toHaveValue('');

    await page.getByLabel('Variant 1 size').fill('4-5Y');
    await page.getByLabel('Variant 1 colour', { exact: true }).fill('Navy');
    await page.getByLabel('Variant 1 SKU').fill(sku);
    await page.getByLabel('Variant 1 stock').fill('7');

    await page.getByRole('button', { name: 'Create product' }).click();
    await expect(page).toHaveURL(/\/admin\/products$/);

    await page.goto(`/admin/products?search=${encodeURIComponent(name)}`);
    await expect(page.getByText(name, { exact: true })).toBeVisible();

    await page.getByRole('link', { name: 'Edit product' }).first().click();
    await expect(page.getByRole('heading', { name: 'Edit product' })).toBeVisible();
    await page.getByLabel('Product name').fill(editedName);
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page).toHaveURL(/\/admin\/products$/);

    await page.goto(`/admin/products?search=${encodeURIComponent(editedName)}`);
    await expect(page.getByText(editedName, { exact: true })).toBeVisible();
    await expect(page.getByText('Active', { exact: true }).first()).toBeVisible();

    page.on('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: 'Archive product' }).first().click();
    await expect(page.getByText('Archived', { exact: true }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Restore product' })).toBeVisible();
  });

  test('categories create, edit and delete', async ({ page }) => {
    await loginAsAdmin(page);
    const stamp = Date.now();
    const name = `Playwright Category ${stamp}`;
    const editedName = `${name} Edited`;

    await page.goto('/admin/categories');
    await expect(page.getByRole('heading', { name: 'Categories' })).toBeVisible();
    await page.getByRole('button', { name: 'New category' }).click();
    await page.getByLabel('Name').fill(name);
    await page.getByLabel('Group').selectOption('main');
    await page.getByLabel('Description').fill('Automated test category');
    await page.getByRole('button', { name: 'Create category' }).click();
    await expect(page.getByRole('heading', { name: 'Main categories' })).toBeVisible();
    await expect(page.getByText(name, { exact: true })).toBeVisible();

    await page.getByRole('button', { name: `Edit ${name}` }).click();
    await page.getByLabel('Name').fill(editedName);
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText(editedName, { exact: true })).toBeVisible();

    page.on('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: `Delete ${editedName}` }).click();
    await expect(page.getByText(editedName, { exact: true })).toHaveCount(0);
  });

  test('orders list opens an order timeline without mutating it', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/admin/orders');
    await expect(page.getByRole('heading', { name: 'Orders' })).toBeVisible();
    await expect(page.getByText(/^GW-\d+/).first()).toBeVisible();

    await page.getByRole('button', { name: /Open/ }).first().click();
    await expect(page.getByRole('heading', { name: /^Order GW-/ })).toBeVisible();
    await expect(page.getByText('Timeline')).toBeVisible();
    await expect(page.getByText('Update status')).toBeVisible();
    await page.getByRole('button', { name: 'Close dialog' }).last().click();
    await expect(page.getByRole('heading', { name: /^Order GW-/ })).toHaveCount(0);
  });

  test('customers, reviews, messages and subscribers load and moderate', async ({ page }) => {
    await loginAsAdmin(page);

    await page.goto('/admin/customers');
    await expect(page.getByRole('heading', { name: 'Customers' })).toBeVisible();
    await expect(page.getByText('priya.sharma@example.com')).toBeVisible();

    await page.goto('/admin/reviews');
    await expect(page.getByRole('heading', { name: 'Reviews' })).toBeVisible();
    const hideButton = page.getByRole('button', { name: 'Hide review' }).first();
    await hideButton.click();
    const publishButton = page.getByRole('button', { name: 'Publish review' }).first();
    await expect(publishButton).toBeVisible();
    await publishButton.click();

    await page.goto('/admin/messages');
    await expect(page.getByRole('heading', { name: 'Messages' })).toBeVisible();
    const markRead = page.getByRole('button', { name: 'Mark read' }).first();
    if (await markRead.count()) {
      await markRead.click();
      await expect(page.getByRole('button', { name: 'Mark unread' }).first()).toBeVisible();
    }

    await page.goto('/admin/subscribers');
    await expect(page.getByRole('heading', { name: 'Subscribers' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Export CSV' })).toBeVisible();
  });

  test('admin inventory updates stock for a variant', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/admin/inventory');
    await expect(page.getByRole('heading', { name: 'Stock control' })).toBeVisible();
    await expect(page.getByText(/Total stock:/).first()).toBeVisible();

    const stockInput = page.getByLabel(/^Stock for /).first();
    const before = Number(await stockInput.inputValue());
    const next = before + 1;
    const saveButton = page.getByRole('button', { name: /^Save stock for / }).first();
    await stockInput.fill(String(next));
    await saveButton.click();
    await expect(stockInput).toHaveValue(String(next));

    // Restore the original value so repeated runs do not drift the seed data.
    await stockInput.fill(String(before));
    await saveButton.click();
    await expect(stockInput).toHaveValue(String(before));
  });

  test('admin screenshots at mobile, tablet and desktop', async ({ page }) => {
    await loginAsAdmin(page);
    for (const [width, height] of [[375, 812], [768, 1024], [1440, 900]]) {
      await page.setViewportSize({ width, height });
      await page.goto('/admin');
      await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
      await page.waitForTimeout(700);
      await expectNoHorizontalOverflow(page);
      await page.screenshot({ path: `${SHOT_DIR}/admin-dashboard-${width}.png`, fullPage: false });

      await page.goto('/admin/products');
      await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible();
      await page.waitForTimeout(400);
      await expectNoHorizontalOverflow(page);
      await page.screenshot({ path: `${SHOT_DIR}/admin-products-${width}.png`, fullPage: false });
    }
  });
});

