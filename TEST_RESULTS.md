# TEST_RESULTS.md — Verified results

**Date:** 2026-12-09
**Environment:** Windows, Node.js 24.x, MongoDB 8.0.40 local single-node replica set `rs0`,
Chromium via Playwright, API on `http://127.0.0.1:8000`, Vite on `http://127.0.0.1:5173`.

This file records only checks that were actually executed. Anything not listed here has
not been verified.

---

## Summary

| Check | Command | Result |
| ----- | ------- | ------ |
| Frontend production build | `npm run build` (in `frontend`) | **Pass** — Vite build completed |
| Backend integration tests | `npm test` (in `backend`) | **Pass** — 14/14 |
| API smoke flow | `node scripts/smoke-api.js` (in `backend`) | **Pass** — full checkout flow |
| Storefront E2E | `npx playwright test tests/e2e/storefront.spec.js` | **Pass** — 8/8 |
| Admin E2E | `npx playwright test tests/e2e/admin.spec.js` | **Pass** — 7/7 |
| Full E2E suite | `npx playwright test` | **Pass** — 15/15 |
| Responsive overflow checks | inside E2E screenshots test | **Pass** at 375 / 768 / 1440 |
| Seed idempotency | re-run `npm run seed` | **Pass** — counts unchanged |
| E2E artefact cleanup | `npm run cleanup:e2e` | **Pass** — baseline restored |

Test data baseline after cleanup: 81 products, 28 categories, 6 demo orders, 243 reviews,
7 users, 2 messages, 3 subscribers.

---

## 1. Backend integration tests

`backend/tests/api.test.js` uses Node's test runner and Supertest against the real app and
seeded replica-set database. Read-only for catalogue data; logins only set cookies.

```
✔ health endpoint reports the API is running
✔ product list returns pagination and respects limit
✔ product list filters by age group and sort order
✔ product list rejects unknown sort values gracefully
✔ product detail exposes variants and pricing
✔ unknown product slug returns 404
✔ filter facets return options and categories
✔ category tree groups age, main and collection categories
✔ customer-only endpoint rejects anonymous requests
✔ admin endpoints are protected
✔ customer login sets a cookie and can read own profile
✔ login rejects a wrong password
✔ login validation rejects malformed payloads
✔ admin login can read the dashboard, customer cannot

tests 14 | pass 14 | fail 0
```

What this proves: seeded catalogue is queryable, filtering/sorting/pagination work, product
detail and variants are present, auth cookies work, anonymous and non-admin requests are
rejected, validation returns 422, and admin dashboard data loads.

---

## 2. API smoke flow

`backend/scripts/smoke-api.js` runs the customer journey against the live API:

```
health: Generations Wear API is running
products: 4 of 81
detail: Family Matching Cotton Tee - Kids variants: 18
login: priya.sharma@example.com role: user
cart: 1 items, total: 1598
order: GW-20261209-627248 Pending total: 1598
duplicate protection: OK
cancel: Cancelled
review: 5
admin login: admin@generationswear.in
dashboard revenue: 21585 orders: 14
admin orders: 3
admin products: 3
categories: 29
```

This exercised: product listing/detail, customer login, cart mutation, transactional COD
order creation, idempotent duplicate-submit protection, cancellation with stock restore,
review creation, admin login and admin dashboard. The order and review created by this run
were removed by the E2E cleanup script.

---

## 3. Playwright end-to-end suite

Config: single Chromium project, `workers: 1`, `baseURL http://127.0.0.1:5173`, default
viewport 1440×900. Full suite: **15 passed**.

### Storefront — 8/8

1. Home page renders hero, catalogue and real images.
2. Shop filters and sorting are persisted in the URL (age + price sort checked against
   network results and reload).
3. Product detail exposes variants, wishlist and reviews.
4. Guest cart persists across reload and merges after sign in.
5. Customer can place and cancel a COD order (confirmation banner, timeline, stock restore).
6. Contact form validates and submits.
7. Unknown routes show the 404 page.
8. Screenshots at mobile, tablet and desktop (375 / 768 / 1440) with no horizontal overflow.

### Admin — 7/7

1. Dashboard shows live stats, revenue chart and recent orders.
2. Product create, edit and archive round trip (variant, image, flags, soft delete).
3. Categories create, edit and delete.
4. Orders list opens an order timeline without mutating it.
5. Customers, reviews, messages and subscribers load and moderate (hide/unhide review,
   message read toggle).
6. Admin inventory updates stock for a variant and restores it.
7. Admin screenshots at mobile, tablet and desktop with no horizontal overflow.

Screenshots produced: `home-*`, `shop-*`, `product-*`, `admin-dashboard-*`,
`admin-products-*` at 375, 768 and 1440 px. They are written to `frontend/screenshots`
(git-ignored). Visual inspection confirmed the editorial layout holds at all three widths,
navigation collapses to a drawer on mobile, and admin tables scroll rather than breaking
the page.

### E2E mutations and cleanup

The suite intentionally mutates demo data: it places and cancels orders, archives a
`Playwright Family Tee …` product, creates a temporary `Playwright Category`, toggles review
visibility, toggles a message read flag and bumps/restores one variant’s stock. After the
runs, `npm run cleanup:e2e` removed the test orders/products/categories/messages and
restored stock, returning the database to the seed baseline.

---

## 4. Production build

`npm run build` in `frontend` succeeded with Vite 6.4.6: 2,100 modules transformed, assets
emitted to `frontend/dist`. No build warnings that block release.

---

## 5. Seed idempotency

`npm run seed` was executed more than once across the project. Re-running produced the same
catalogue counts (81 products / 1,395 variants / 28 categories / 243 reviews) without
duplicate slugs, emails or SKUs.

---

## 6. Responsiveness

Automated `scrollWidth - clientWidth <= 1` assertions passed at 375, 768 and 1440 px on
home, shop, product detail, admin dashboard and admin products. Screenshots were opened and
checked by eye for clipping, overlap and unreadable text.

---

## 7. Known gaps / not verified

- No browser test on Firefox, WebKit or real mobile devices — Chromium only.
- No automated coverage of every admin mutation (e.g. customer deactivation, subscriber
  delete) at the API level; the main admin flows are covered through the browser suite.
- No load/performance, penetration or accessibility-audit tooling was run. Accessibility
  was handled by construction (labels, focus states, skip link) and manual inspection.
- Payment is Cash on Delivery only; no gateway integration exists to test.
- No email delivery is wired, so email copy is UI-only.
- File uploads beyond image type/size validation were not fuzz-tested.
- Production deployment (HTTPS cookies, Atlas, static hosting) was not performed.
