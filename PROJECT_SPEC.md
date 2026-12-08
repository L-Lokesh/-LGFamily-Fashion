# Generations Wear — Project Specification

**Brand:** Generations Wear  
**Tagline:** One Family. Every Generation. Every Style.  
**Type:** Full-stack MERN clothing e-commerce application (portfolio/production-style)  
**Status:** Implemented, seeded and end-to-end tested (see `TEST_RESULTS.md`)

---

## 1. Goals

Build a complete, believable family-fashion storefront where a household can shop across
newborn, kids, teens, adults and seniors, backed by a real database, real inventory,
secure authentication and an operational admin dashboard. Every advertised feature must
work end-to-end — no static mock cards or fake API responses.

### Fixed stack

| Layer      | Technology |
| ---------- | ---------- |
| Frontend   | React 18, Vite 6, JavaScript, Tailwind CSS 3, React Router 6, Axios, Context API, Lucide, React Hot Toast, Recharts |
| Backend    | Node.js, Express 4, Mongoose 8, MongoDB, JWT, bcryptjs, cookie-parser, Helmet, CORS, express-rate-limit, express-validator, Multer, dotenv |
| Testing    | Node `--test`, Supertest, Playwright (Chromium) |
| Database   | MongoDB 8.0.40 local single-node replica set `rs0` (Atlas-compatible) |

No TypeScript, Redux, GraphQL or microservices are used.

---

## 2. Catalogue model

### 2.1 Age groups (6)

`newborn`, `kids`, `teens`, `women`, `men`, `seniors`

The UI also labels the kids filter “2–12 years”. Age groups are first-class fields on
products and URL filter `ageGroup`.

### 2.2 Main categories (16)

Shirts, T-Shirts, Tops & Blouses, Dresses, Bottoms, Denim, Outerwear, Ethnic Wear,
Knitwear, Loungewear, Nightwear, Activewear, School Wear, Baby Essentials, Footwear,
Accessories.

### 2.3 Special collections (6)

Everyday Essentials, Office & Formal, Traditional & Ethnic, Wedding & Celebration,
Family Matching, Comfort.

`Category` documents carry `group: 'age' | 'main' | 'collection'`, so the same collection
powers navigation, the shop sidebar and admin category CRUD.

### 2.4 Seed data

- 81 products (≥ 60 target; the seeder distributes them across all age groups)
- 1,395 variants with size/colour/SKU/stock/price
- 243 reviews
- 6 demo customers + 1 admin + addresses, wishlists and carts
- 6 demo orders across the status lifecycle
- 2 contact messages, 3 newsletter subscribers
- 60 verified Unsplash photos downloaded to `backend/public/seed`, plus `fallback.svg`
  and `backend/seed/image-manifest.json` with attribution

The seed command is idempotent and can be re-run without duplicating records.

---

## 3. Storefront requirements

### 3.1 Home page — 15 sections

1. Announcement bar
2. Header / primary navigation
3. Hero editorial
4. Shop by age
5. Main categories
6. New arrivals
7. Special collections
8. Best sellers
9. Promo / campaign banner
10. Family matching edit
11. Trending pieces
12. Brand story
13. Testimonials / social proof
14. Newsletter
15. Footer

### 3.2 Shop

- Server-side filtering + pagination (never filter a pre-fetched page in the browser)
- Filters: search, age group, gender/wearer, category, collection, brand, size, colour,
  price range, availability, rating, sale/trending/new flags
- Sorting: newest, price ascending/descending, best selling, rating, discount
- All active filters, sort and page persist in the URL and survive reload/share
- Responsive filter drawer on mobile, sidebar on desktop
- Product cards use real images, real prices, ratings and stock states

### 3.3 Product detail

- Gallery with local fallback image
- Size and colour variant selection with per-variant stock
- Quantity control bounded by stock
- Add to bag, wishlist toggle, breadcrumb
- Description, fabric, care, shipping/returns information
- Reviews list + rating summary; signed-in purchase review form
- Related products

### 3.4 Cart and wishlist

- Guest cart in `localStorage`; signed-in cart on the server
- Automatic merge of guest cart on sign-in
- Quantity update/remove, stock warnings, shipping threshold messaging
- Wishlist requires an account and supports move-to-cart
- Cart totals are display-only; the server recalculates at checkout

### 3.5 Checkout and orders

- Auth required; saved addresses or a new address form
- COD payment method (`paymentProvider: 'cod'`)
- Server-side price, stock, coupon-free total and shipping validation
- Transactional order placement with idempotency key (duplicate submissions safe)
- Order confirmation with receipt copy, timeline and item summary
- Order history with status filters and pagination
- Customer cancellation allowed in `Pending`, `Confirmed`, `Processing`; stock restored
- Status lifecycle: `Pending → Confirmed → Processing → Shipped → Delivered`
- Cancelled is terminal

### 3.6 Supporting pages

About / brand story, Contact form + newsletter, Login, Register, Account (profile,
password, addresses), Wishlist, 404.

---

## 4. Admin requirements

Protected by authentication **and** a server-side `role === 'admin'` check.

| Area         | Capabilities |
| ------------ | ------------ |
| Dashboard    | Revenue (net), orders, products, customers, reviews, unread messages, subscribers, categories; monthly sales area chart (Recharts); recent orders; low-stock list |
| Products     | Paginated/searchable list; create/edit; images (URL + upload); flags (active/new/trending/best seller); SEO fields; variants (size, colour, hex, SKU, stock, price); soft delete/archive and restore |
| Inventory    | Per-variant inline stock editing with saved-state feedback and low-stock filter |
| Categories   | Grouped CRUD for age groups, main categories and collections |
| Orders       | List/filter; order modal with customer, address, items, payment summary, timeline; allowed status transitions |
| Customers    | List, order count/spend, activate/deactivate |
| Reviews      | List, hide/publish, delete |
| Messages     | List, mark read/unread, delete |
| Subscribers  | List and CSV export |

Soft-deleted products remain queryable by admins but are excluded from the storefront.

---

## 5. Data model

```
User          name, email (unique), password (bcrypt), phone, role, isActive,
              addresses[] (embedded snapshot / Address collection)
Address       user, label, fullName, phone, line1, line2, city, state, pincode,
              isDefault
Category      name, slug, group, description, image, sortOrder, isActive
Product       name, slug, brand, description, fabric, care, category, categorySlug,
              ageGroup, gender, collection, mrp, price, images[], variants[],
              ratingAverage, ratingCount, soldCount, flags, seo, deletedAt
Variant       (embedded) size, color, colorHex, sku (globally unique), stock, price
Cart          user, items[{ product, variantId, quantity }]
Wishlist      user, products[]
Order         orderNumber, user, items[{ product, variantId, name, sku, price,
              quantity }], shippingAddress, contactEmail, contactPhone,
              paymentProvider, paymentStatus, itemsPrice, shippingPrice, totalPrice,
              status, statusHistory[{ status, note, at }], cancelReason,
              idempotencyKey
Review        product, user, rating, title, comment, isVerifiedPurchase, isVisible
Message       name, email, subject, message, isRead
Subscriber    email (unique), source, isActive
```

Indexes cover slugs, category/age/collection/gender/price/flags, SKUs, order numbers,
idempotency keys and review uniqueness (`product + user`).

---

## 6. API surface (all under `/api`)

### Public / customer

```
GET    /health
GET    /products                     list with filters, sort, pagination
GET    /products/filters             available filter facets
GET    /products/:slug               product detail
GET    /products/:slug/reviews       paginated reviews
GET    /categories                   grouped category tree
GET    /categories/:slug

POST   /auth/register                set httpOnly cookie
POST   /auth/login
POST   /auth/logout
GET    /auth/me                      protected
PATCH  /auth/profile                 protected
PATCH  /auth/password                protected
GET    /auth/addresses               protected CRUD

GET    /cart                         guest or server cart
POST   /cart
POST   /cart/merge
PATCH  /cart/:variantId
DELETE /cart/:variantId
DELETE /cart

GET    /wishlist                     protected
POST   /wishlist
DELETE /wishlist/:productId
POST   /wishlist/:productId/move-to-cart

POST   /orders                       protected, transactional, idempotent
GET    /orders/my                    protected
GET    /orders/:id                   owner or admin
POST   /orders/:id/cancel            owner, allowed states only

POST   /reviews                      protected
PATCH  /reviews/:id                  owner
DELETE /reviews/:id                  owner or admin

POST   /contact/messages
POST   /contact/newsletter
```

### Admin (`/api/admin`, admin role required)

```
GET    /dashboard
GET    /customers                    PATCH /customers/:id
GET    /products                     GET /products/:id
POST   /products                     PATCH /products/:id
DELETE /products/:id                 soft delete
POST   /products/:id/restore
PATCH  /products/:id/variants/:variantId/stock
POST   /upload                       Multer image upload
GET    /categories                   POST / PATCH / DELETE
GET    /orders                       GET /orders/:id
PATCH  /orders/:id/status
GET    /reviews                      PATCH /reviews/:id/visibility
DELETE /reviews/:id
GET    /messages                     PATCH /messages/:id
DELETE /messages/:id
GET    /subscribers                  DELETE /subscribers/:id
```

Errors use a consistent `{ success: false, message }` envelope. Successful list responses
include `pagination` where applicable.

---

## 7. Security & integrity requirements

- Passwords hashed with bcryptjs; never returned in API responses.
- JWT stored in an `httpOnly`, `sameSite=lax` cookie; `secure` in production.
- Every mutating customer/admin route verifies authentication; admin routes additionally
  verify the database role on each request.
- Validation via express-validator for auth, addresses, products, categories, orders,
  reviews, contact and newsletter payloads.
- Helmet, CORS allow-list, global/auth/write rate limiters (configurable via env), 1 MB
  JSON limit, request-origin guard for state-changing requests.
- Multer restricts uploads to images with size limits; filenames are generated.
- Central async error handler; no stack traces leak to clients in production.
- Prices, shipping and stock are recalculated server-side at checkout; client-sent prices
  are ignored.
- Order creation uses a MongoDB transaction and idempotency key; cancellation restores
  stock transactionally.
- Soft-delete prevents accidental loss of catalogue data.

---

## 8. Design system

| Token | Value |
| ----- | ----- |
| Ink   | `#1C1C1C` |
| Paper | `#FFFFFF` |
| Cream | `#F8F7F4` |
| Gold  | `#B58A5A` |
| Sand  | `#E8DED2` |
| Char  | `#292929` |
| Muted | `#777777` |

- Inter for body/UI; Cormorant Garamond for editorial serif headings.
- Mobile-first layouts, generous whitespace, thin rules, uppercase micro-labels.
- Skeleton loaders, empty states, error states with retry, toast feedback.
- Accessible labels, focus states, skip link, keyboard-friendly drawer/modal controls.
- Verified at 375 px, 768 px and 1440 px via Playwright screenshots + overflow checks.

---

## 9. Acceptance criteria

- [x] Storefront builds and runs against the real API.
- [x] 6 age groups, 16 main categories and 6 collections seeded.
- [x] ≥ 60 products with real local images, variants, stock and reviews.
- [x] Server-side shop filtering, sorting, pagination and URL persistence.
- [x] Guest cart persistence + merge after sign-in.
- [x] Wishlist add/remove/move-to-cart.
- [x] Transactional COD checkout with idempotency and server-calculated totals.
- [x] Order history, detail, tracking timeline and cancellation with stock restore.
- [x] Reviews create/edit/delete with verified-purchase badge; admin moderation.
- [x] Admin dashboard, products, inventory, categories, orders, customers, reviews,
      messages and subscribers.
- [x] Auth, validation, role checks, rate limiting, Helmet, CORS, uploads, errors.
- [x] Idempotent seed safe to re-run.
- [x] Backend smoke test, frontend production build and 15 Playwright tests pass.
- [x] Documentation, environment examples and Git history.
