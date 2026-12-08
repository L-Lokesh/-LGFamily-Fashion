# Generations Wear

**One Family. Every Generation. Every Style.**

A production-style MERN clothing store for the whole family — newborn to seniors. The
repository contains a React storefront, a full admin dashboard, an Express/MongoDB API,
a realistic seeded catalogue, and browser end-to-end tests.

![Stack](https://img.shields.io/badge/stack-MERN-1C1C1C) ![React](https://img.shields.io/badge/React-18-1C1C1C) ![Node](https://img.shields.io/badge/Node-Express-1C1C1C) ![MongoDB](https://img.shields.io/badge/MongoDB-8-1C1C1C)

---

## Highlights

- **Storefront** — editorial home page (15 sections), shop with server-side filtering and
  pagination, product detail with size/colour variants, guest + signed-in cart with merge,
  wishlist, COD checkout, order tracking and cancellation, reviews.
- **Admin dashboard** — revenue chart, live stats, product/variant/image CRUD with soft
  delete, categories, orders and status transitions, customers, inventory, reviews,
  messages and newsletter subscribers (CSV export).
- **Real data** — 81 seeded products across 6 age groups, 1,395 variants, 243 reviews,
  demo customers and demo orders. Product photography is 60 verified real photos stored
  locally in `backend/public/seed` with an attribution manifest.
- **Security** — hashed passwords, httpOnly JWT cookies, protected customer/admin routes,
  server-side role checks, Express Validator, Helmet, CORS allow-list, rate limiting,
  secure uploads, central error handling. Prices are always recalculated on the server.
- **Quality** — mobile-first responsive UI verified at 375 / 768 / 1440 px, skeletons,
  empty and error states, accessible controls, 15 passing Playwright end-to-end tests.

---

## Quick start (Windows, local MongoDB)

> Requires Node.js 18+ and PowerShell. The repository ships scripts that download and run
> a portable MongoDB 8.0.40 single-node replica set — no global MongoDB install needed.

```powershell
# 1. Install dependencies for root, API and web app
npm run setup

# 2. Start MongoDB as a single-node replica set on 127.0.0.1:27017
npm run db:start

# 3. Create backend/.env from the example and adjust secrets if needed
Copy-Item backend/.env.example backend/.env

# 4. Seed the catalogue (idempotent — safe to re-run)
npm run seed

# 5. Run the API (8000) and Vite dev server (5173) together
npm run dev
```

Open **http://localhost:5173**. The API health check is at
**http://localhost:8000/api/health**.

### Demo accounts

| Role     | Email                        | Password      |
| -------- | ---------------------------- | ------------- |
| Customer | `priya.sharma@example.com`   | `Customer@123` |
| Admin    | `admin@generationswear.in`   | `Admin@12345`  |

Both accounts are also available through the “Fill customer login” / “Fill admin login”
buttons on the sign-in page. Additional seeded customer accounts exist for reviews and
order history; see `backend/seed/seed.js`.

### MongoDB Atlas instead of local MongoDB

Set `MONGO_URI` in `backend/.env` to your Atlas connection string. A replica set (or Atlas
cluster) is required because checkout uses MongoDB transactions.

---

## Scripts

Run from the repository root:

| Command              | What it does                                              |
| -------------------- | --------------------------------------------------------- |
| `npm run setup`      | Install root, backend and frontend dependencies            |
| `npm run db:start`   | Start the portable local MongoDB replica set               |
| `npm run db:stop`    | Stop the local MongoDB process                             |
| `npm run seed`       | Seed/upsert catalogue, users, reviews and demo orders      |
| `npm run dev`        | Run API and Vite together with coloured logs               |
| `npm run dev:api`    | Run only the API with nodemon                              |
| `npm run dev:web`    | Run only the Vite dev server                               |
| `npm run build`      | Production build of the frontend                           |
| `npm test`           | Backend unit/integration tests (`node --test`)             |
| `npm run test:e2e`   | Playwright browser suite (requires the stack running)      |
| `npm run cleanup:e2e`| Remove artefacts created by E2E runs and restore stock     |

### Running the end-to-end suite

Start MongoDB, the API and Vite first, then:

```powershell
npm run test:e2e
```

The suite is configured for a single Chromium project, `baseURL =
http://127.0.0.1:5173`, and runs serially because it mutates shared demo state. Screenshots
are written to `frontend/screenshots` (git-ignored). After a run, execute
`npm run cleanup:e2e` to remove test products/categories/messages/orders and restore any
stock changes.

---

## Project structure

```
.
├── backend/
│   ├── config/          Mongoose connection
│   ├── controllers/     Auth, products, cart, orders, reviews, admin
│   ├── middleware/      Auth/roles, validation, uploads, rate limits, errors
│   ├── models/          User, Address, Product (embedded variants), Cart, Wishlist,
│   │                    Order, Review, Category, Message, Subscriber
│   ├── public/seed/     60 local product photos + fallback SVG + manifest
│   ├── routes/          Public and admin REST routes under /api
│   ├── scripts/         smoke-api.js, cleanup-e2e.js
│   ├── seed/            Idempotent catalogue and demo-data seeder
│   ├── services/        Pricing / order helpers
│   ├── uploads/         Runtime Multer uploads (git-ignored)
│   ├── app.js           Express app (Helmet, CORS, rate limits, routes)
│   └── server.js        Boots DB + HTTP server
├── frontend/
│   ├── src/
│   │   ├── components/  Storefront, layout, admin and shared UI
│   │   ├── context/     Auth, Cart, Wishlist providers
│   │   ├── lib/         Axios client, formatters
│   │   ├── pages/       Storefront + account pages and admin pages
│   │   ├── App.jsx      Route tree
│   │   └── main.jsx
│   ├── tests/e2e/       Playwright storefront + admin specs
│   └── playwright.config.js
├── scripts/             Portable MongoDB start/stop + replica-set init
├── .database/           Local MongoDB data/binaries (git-ignored)
└── docs: README.md, PROJECT_SPEC.md, AGENTS.md, PROGRESS.md, TEST_RESULTS.md
```

---

## How the store works

- **Catalogue** — `Product` documents embed `variants` (`size`, `color`, `colorHex`, `sku`,
  `stock`, `price`). Global SKU uniqueness is enforced by the API. Soft-deleted products
  are hidden from the storefront but remain visible to admins with a restore action.
- **Cart** — guests use `localStorage`; signed-in users use a server cart keyed by user.
  On login the guest cart is merged server-side. Stock warnings are returned with the cart.
- **Checkout** — COD only, modular `paymentProvider: 'cod'`. The client sends variant IDs
  and quantities plus an idempotency key; the server recalculates every price, validates
  stock inside a transaction, decrements stock, clears the cart and returns the order.
  Duplicate submissions with the same key return the existing order.
- **Orders** — lifecycle `Pending → Confirmed → Processing → Shipped → Delivered`.
  Customers can cancel in the first three states, which restores stock. Admin uses the
  same status machine from the order modal.
- **Reviews** — one review per user/product, auto-published, marked verified when the user
  has a delivered order containing the product. Admins can hide or delete reviews.
- **Shipping** — free above ₹999, otherwise ₹79. All amounts are INR.

---

## Environment variables

`backend/.env.example` documents everything the API needs. The important ones:

```ini
PORT=8000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/generations_wear?replicaSet=rs0
JWT_SECRET=replace-with-a-long-random-string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173,http://127.0.0.1:5173
ADMIN_NAME=Generations Wear Admin
ADMIN_EMAIL=admin@generationswear.in
ADMIN_PASSWORD=Admin@12345
LOW_STOCK_THRESHOLD=5
```

`frontend/.env.example` documents `VITE_API_URL` (defaults to the Vite proxy) and
`PLAYWRIGHT_BASE_URL`. In development the Vite server proxies `/api`, `/uploads` and
`/seed` to `http://127.0.0.1:8000`, so cookies stay same-origin.

> **Never commit real `.env` files or JWT secrets.** The repository `.gitignore` excludes
> them; only `.env.example` files are tracked.

---

## Production notes

1. Build the frontend with `npm run build` (`frontend/dist`).
2. Serve `frontend/dist` from a static host or add Express static hosting and SPA fallback.
3. Set `NODE_ENV=production`, a strong `JWT_SECRET`, and the deployed `CLIENT_URL` in the
   API environment. Production cookies are `secure`, so HTTPS is required.
4. Use MongoDB Atlas (replica set) via `MONGO_URI`.
5. Uploads are stored on local disk by default; point Multer at a persistent volume or
   swap the storage engine for object storage before scaling horizontally.
6. This build intentionally ships **Cash on Delivery only**; add a payment provider
   behind the existing `paymentProvider` field when needed. Transactional email is also
   out of scope — the UI confirms the receipt email copy, but no mail service is wired.

---

## Image credits

The 60 product photos under `backend/public/seed` were downloaded from Unsplash and are
used for demo purposes. Filenames, source pages and photographer attribution are recorded
in `backend/seed/image-manifest.json`. Replace them with your own licensed photography
before a commercial launch. `fallback.svg` is served by the frontend whenever an image is
missing or fails to load.

---

## Documentation

- [`PROJECT_SPEC.md`](./PROJECT_SPEC.md) — scope, requirements, data model and API surface
- [`AGENTS.md`](./AGENTS.md) — operating guide for AI/code agents working in this repo
- [`PROGRESS.md`](./PROGRESS.md) — phased implementation log and remaining ideas
- [`TEST_RESULTS.md`](./TEST_RESULTS.md) — the latest verified test runs and known gaps
