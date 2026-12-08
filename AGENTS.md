# AGENTS.md — Operating guide for code agents

This repository is a complete MERN storefront plus admin dashboard. Read this file before
changing anything. The goal is to keep the demo data, the API contract and the end-to-end
suite green.

---

## 1. Repository map

```
backend/
  app.js                 Express app: Helmet, CORS, sanitize, rate limits, routes, errors
  server.js              Boots MongoDB then the HTTP server
  config/db.js           Mongoose connection
  models/                User, Address, Category, Product (variants embedded), Cart,
                         Wishlist, Order, Review, Message, Subscriber
  controllers/           Route handlers; all wrapped in asyncHandler
  routes/                /api public + customer routes; /api/admin admin routes
  middleware/            auth (protect/adminOnly), validate, upload, rateLimit, sanitize, error
  services/              checkout/pricing helpers used by order controller
  utils/                 ApiError, asyncHandler, token, slugify, productQuery
  seed/                  seed.js (idempotent) + image-manifest.json
  public/seed/           60 local product photos + fallback.svg (committed)
  uploads/               Runtime Multer uploads (git-ignored)
  scripts/               smoke-api.js, cleanup-e2e.js
  tests/api.test.js      Node test + Supertest integration tests
frontend/
  src/context/           AuthContext, CartContext, WishlistContext
  src/lib/               api.js (Axios), format.js, adminFormat.js
  src/components/        SmartImage, ProductCard, RatingStars, Price, States, Skeletons,
                         layout/, admin/
  src/pages/             Storefront + account pages
  src/pages/admin/       Admin dashboard pages
  src/App.jsx            Route tree and guards
  tests/e2e/             Playwright storefront + admin specs
  playwright.config.js   Single Chromium project, baseURL 127.0.0.1:5173
scripts/                 Portable MongoDB start/stop/init
```

---

## 2. Prerequisites and commands

Run commands from the repository root unless noted.

```powershell
npm run setup        # install root + backend + frontend deps
npm run db:start     # start portable MongoDB 8.0.40 replica set on 127.0.0.1:27017
npm run seed         # idempotent catalogue/demo-data seed
npm run dev          # API (8000) + Vite (5173)
npm test             # backend integration tests (MongoDB must be running)
npm run test:e2e     # Playwright suite (stack must be running)
npm run build        # production frontend build
npm run cleanup:e2e  # remove E2E artefacts and restore variant stock
```

`backend/.env` is required and git-ignored. Copy `backend/.env.example` and keep a
replica set URI — checkout and cancellation use MongoDB transactions.

---

## 3. Non-negotiable contracts

### API envelope

- Success: `{ success: true, ...payload }`.
- List endpoints include `pagination: { page, limit, total, pages }`.
- Error: `{ success: false, message, details? }`, produced by `middleware/error.js`.
- Validation failures return **422** (not 400). `validate` is shared.
- Never return a password hash; use `user.toSafeJSON()`.

### Cart

`{ cart: { items, summary, count, warnings } }`. Guest carts live in `localStorage` on the
client; server cart requires auth. Login calls `POST /api/cart/merge`.

### Orders

`totalPrice` is authoritative. Client-submitted prices are ignored. Checkout requires an
`idempotencyKey`; resubmission returns the existing order. Status flow:
`Pending → Confirmed → Processing → Shipped → Delivered`; `Cancelled` is terminal and
restores stock. Customers cancel only from Pending/Confirmed/Processing.

### Products

Variants are embedded and each has `size`, `color`, `colorHex`, `sku`, `stock`, `price`.
SKUs are globally unique (controller-level check). Soft delete sets `deletedAt`; storefront
queries exclude deleted/inactive products, admin list can see and restore them.

### Auth

JWT lives in an `httpOnly` cookie (`gw_token`), `sameSite=lax`, `secure` in production.
`protect` verifies the cookie and reloads the user; `adminOnly` re-checks the database role
on every request. Never trust a role from the client.

### Images

Storefront uses local paths under `/seed/*.jpg`; `SmartImage` falls back to
`/seed/fallback.svg`. Uploads go through Multer (image MIME + size limit) into
`backend/uploads`. Do not introduce remote hotlinked images for seeded products.

---

## 4. Frontend conventions

- JavaScript only. No TypeScript, Redux, GraphQL or additional state libraries.
- Data fetching is plain Axios via `src/lib/api.js` (`withCredentials: true`) inside
  `useEffect`, with loading/error/empty states from `components/States.jsx`.
- Shop state lives in the URL (`useSearchParams`); server does the filtering and pagination.
- Styling uses Tailwind tokens: `ink #1C1C1C`, `paper #FFFFFF`, `cream #F8F7F4`,
  `gold #B58A5A`, `sand #E8DED2`, `char #292929`, `muted #777777`. Headings use
  `font-serif` (Cormorant Garamond); body uses Inter.
- Mobile-first. Breakpoints are verified at 375 / 768 / 1440 px. Avoid fixed widths that
  cause horizontal scroll.
- Toasts via `react-hot-toast`. Icons via `lucide-react`. Charts via Recharts.
- Route guards are declared in `App.jsx` (`RequireAuth`, `RequireAdmin`, `GuestOnly`).

---

## 5. Testing rules

1. Run `npm test` after backend changes (requires `db:start` + `seed`).
2. Run `npm run test:e2e` after UI/flow changes. The suite mutates shared demo data; run
   `npm run cleanup:e2e` afterwards.
3. The E2E specs run serially (`workers: 1`) because they create orders, products,
   categories and messages. Do not enable parallel workers without isolating data.
4. Screenshots are written to `frontend/screenshots` (git-ignored) and the specs assert no
   horizontal overflow at all three widths.
5. Never claim a feature works unless a test or a manual check actually exercised it.
   Record results in `TEST_RESULTS.md`.

Known selector notes:

- Login inputs are `#email` / `#password`.
- Admin variant colour input must be matched with `{ exact: true }` (a colour swatch input
  shares the label prefix).
- Mrp/price labels use the `₹` character; label text must match exactly.
- Order modal has two “Close dialog” buttons; use `.last()` for the header button.
- Shop age filter is a checkbox inside the “2–12 years” label.

---

## 6. Seeding and cleanup

- `npm run seed` is idempotent: it upserts by slug/email/SKU and is safe to re-run.
- Demo credentials:
  - customer `priya.sharma@example.com` / `Customer@123`
  - admin `admin@generationswear.in` / `Admin@12345`
- E2E cleanup removes `Playwright Family Tee …` products, `Playwright Category …`
  categories, non-`GW-DEMO-*` orders, `pw-*` contact messages, and restores stock for any
  non-cancelled test order before deleting it.
- Do not “fix” a test by deleting seed data or weakening assertions.

---

## 7. Environment and secrets

- Only `.env.example` files are committed. Never commit `.env`, JWT secrets, admin
  passwords for real deployments, uploads or the `.database/` directory.
- `CLIENT_URL` accepts a comma-separated allow-list. In development, localhost/127.0.0.1
  on ports 5173/4173 are allowed automatically when `NODE_ENV !== 'production'`.
- Rate limits are configurable: `RATE_LIMIT_GLOBAL_MAX`, `RATE_LIMIT_AUTH_MAX`,
  `RATE_LIMIT_WRITE_MAX` (per 15 minutes). The global limiter is mounted on `/api` only.
- Testing with many E2E runs may hit auth limits; raise `RATE_LIMIT_AUTH_MAX` in local
  `backend/.env` rather than disabling the limiter.

---

## 8. Definition of done

- `npm run build` succeeds with no errors.
- `npm test` passes against a seeded local replica set.
- `npm run test:e2e` passes (15 tests) and screenshots show no responsive regressions.
- Docs (`README.md`, `PROJECT_SPEC.md`, `TEST_RESULTS.md`) reflect reality.
- New code follows the existing patterns and keeps the API envelope stable.
