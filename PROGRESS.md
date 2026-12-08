# PROGRESS.md — Implementation log

**Project:** Generations Wear — family fashion e-commerce (MERN)
**Started:** 2026-12-09
**State:** Feature complete, seeded, documented and end-to-end tested. Git history initialized.

---

## Phase 0 — Environment & tooling

- [x] Monorepo layout: `backend/`, `frontend/`, root scripts, docs.
- [x] Root `package.json` with setup/dev/build/test/seed/db scripts.
- [x] Portable MongoDB 8.0.40 downloaded into git-ignored `.database/`.
- [x] Single-node replica set `rs0` initialised (required for transactions).
- [x] `scripts/start-db.ps1`, `scripts/stop-db.ps1`, `scripts/init-replset.js`.
- [x] `.gitignore` for deps, env files, database, uploads, build and test output.
- [x] Tailwind v3, React 18, Express 4, Mongoose 8, Multer 2.x.

## Phase 1 — Backend foundation

- [x] Express app with Helmet, CORS allow-list, cookie parser, sanitization, JSON limit,
      origin guard for state-changing requests, central 404/error handler.
- [x] Mongoose connection and all 11 models (embedded product variants).
- [x] Auth: register/login/logout/me, profile/password, address CRUD.
- [x] JWT in httpOnly cookie; bcryptjs hashing; `protect` + `adminOnly`.
- [x] Validation middleware shared across auth, addresses, products, categories, orders,
      reviews, contact and newsletter.
- [x] Rate limiters (global/auth/write) configurable by environment.
- [x] Multer image upload with type/size restrictions.
- [x] Products: filters, facets, sort, pagination, detail, reviews, global SKU checks.
- [x] Cart: guest-safe API, add/update/remove/clear, guest merge.
- [x] Wishlist with move-to-cart.
- [x] Orders: transactional COD checkout, idempotency key, stock decrement, cancellation
      with stock restore, status machine, order history.
- [x] Reviews: one per user/product, verified-purchase flag, owner edit/delete.
- [x] Admin: dashboard stats/chart, products + variants + stock + restore, categories,
      orders, customers, reviews, messages, subscribers.

## Phase 2 — Seed data & images

- [x] 60 verified Unsplash photos downloaded locally and validated, plus fallback SVG.
- [x] `backend/seed/image-manifest.json` records source pages and photographers.
- [x] Idempotent seeder: 28 categories (6 age, 16 main, 6 collections), 81 products,
      1,395 variants, 6 customers + admin, 6 demo orders, 243 reviews, 2 messages,
      3 subscribers.
- [x] INR pricing, shipping rule (free ≥ ₹999, else ₹79), realistic stock levels.
- [x] Seed re-run verified idempotent (counts unchanged).

## Phase 3 — Frontend foundation

- [x] Vite + React Router + Tailwind setup, design tokens and typography.
- [x] Axios client with credentials and centralized error messages.
- [x] Auth, Cart and Wishlist contexts (guest localStorage, server sync, merge on login).
- [x] Shared components: SmartImage, ProductCard, Price, RatingStars, skeletons,
      empty/error states, newsletter form.
- [x] Header (search, nav drawer, cart count, account menu), footer, layout, route guards.

## Phase 4 — Storefront

- [x] Home page with all 15 sections (announcement → footer).
- [x] Shop with server-side filters, sort, pagination and URL persistence.
- [x] Product detail: gallery, variant picker, stock bounds, wishlist, reviews, related.
- [x] Cart: quantity/remove, stock warnings, shipping threshold, order summary.
- [x] Checkout: saved/new address, COD, idempotency, order placement.
- [x] Order confirmation, order list with status filters, detail with timeline and cancel.
- [x] Wishlist page, Account (profile/password/addresses), Login, Register.
- [x] About, Contact, Newsletter, 404.
- [x] Responsive, accessible UI with skeletons, toasts and empty/error states.

## Phase 5 — Admin UI

- [x] Admin layout with sidebar and responsive drawer.
- [x] Dashboard: net revenue, orders, products, customers, reviews, unread messages,
      subscribers, categories; Recharts monthly sales; recent orders; low stock.
- [x] Products: search/pagination, create/edit form (images URL + upload, flags, SEO,
      variants), archive and restore.
- [x] Inventory: per-variant inline stock editing, low-stock filter, saved feedback.
- [x] Categories grouped CRUD; Orders with modal and status transitions; Customers with
      activation toggle; Reviews hide/delete; Messages read/delete; Subscribers CSV export.

## Phase 6 — Verification

- [x] `frontend` production build passes.
- [x] Backend integration suite: 14 tests (public catalogue, auth, role gates, admin).
- [x] API smoke script covers health → login → cart → order → duplicate guard → cancel →
      review → admin dashboard.
- [x] Playwright storefront suite: 8 tests (home, shop URL filters, product variants,
      guest cart merge, COD place/cancel, contact, 404, responsive screenshots).
- [x] Playwright admin suite: 7 tests (dashboard, product CRUD, category CRUD, order modal,
      moderation pages, inventory stock, responsive screenshots).
- [x] Full Playwright suite green: 15/15.
- [x] Screenshots at 375 / 768 / 1440 with explicit no-horizontal-overflow assertions.
- [x] E2E cleanup script added; demo baseline restored after test runs.
- [x] Stabilised admin order assertions to accept seeded `GW-DEMO-*` orders so the suite
      passes from a clean baseline, not just after other tests have created orders.
- [x] Known defects fixed: inventory saved-state baseline, Orders retry refetch, unused
      Wishlist cart hook, E2E encoding/selector issues.
- [x] Docs: README, PROJECT_SPEC, AGENTS, PROGRESS, TEST_RESULTS, `.env.example` files.

---

## Deliberate scope limits

- Cash on Delivery only; no payment gateway is wired. The `paymentProvider` field and
  order flow are structured for adding one later.
- No transactional email service; confirmation copy is UI-only.
- Uploads use local disk storage, suited to a single instance.
- Local MongoDB is a developer convenience; production should use Atlas.
- No automated backend coverage for every admin mutation (admin flows are covered through
  Playwright browser tests instead).

## Ideas beyond the brief

- Coupons/discount codes and gift cards.
- Email/SMS notifications for order state changes.
- Object storage + CDN for uploaded images.
- Saved addresses validation against a postal API.
- Product recommendations based on purchase history.
- Multi-currency display (prices are INR-only today).
