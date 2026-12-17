# RUNNER

A sneaker and sports-shoe store: 3D product views, a real cart and checkout, customer accounts, order tracking, and an admin dashboard that reads and writes the same database the storefront uses.


Live: https://runner-roan-seven.vercel.app

![stack](https://img.shields.io/badge/React-18-1f2937) ![stack](https://img.shields.io/badge/Vite-5-1f2937) ![stack](https://img.shields.io/badge/Tailwind-3-1f2937) ![stack](https://img.shields.io/badge/Express-4-1f2937) ![stack](https://img.shields.io/badge/MongoDB-Mongoose-1f2937)

## What is in here

**Storefront (25 routes)**

- Home with a hero, featured drops, category rails and a live promotion banner
- Shop with filters (category, gender, price, size, colour, brand), sorting and pagination, all server-side
- Collection pages for men, women, kids, running, sneakers and sports
- Product page with a real-time 3D shoe you can rotate, a colour/size picker that reflects stock per variant, reviews, related products and add-to-cart
- Search with suggestions, a wishlist, a slide-out cart
- Checkout with address, delivery method (standard, express, free over $150), coupon codes and cash-on-delivery or card payment
- Order confirmation, order tracking by order number, account area (profile, addresses, password), order history and order detail with cancel
- Login, register, forgot password, reset password
- About, contact, FAQ, shipping and returns, privacy, terms, 404

**Admin dashboard (11 screens)** — `/admin`, server-checked on every request, not just hidden in the UI

Dashboard KPIs, orders (status updates with a status history), products (create, edit, delete, variants), categories and brands, customers (with role changes), review moderation, coupons, inventory (per-variant stock), promotions, analytics (revenue by day, category, product, status mix) and the contact inbox.

**API (42 endpoints)** — auth with JWT in an HttpOnly cookie, products and facets, cart (guest carts merge on login), orders, coupons, reviews, wishlist, newsletter, contact, admin.

## Stack

| Layer | Choice |
| --- | --- |
| Client | React 18, Vite 5, Tailwind CSS 3, Framer Motion, GSAP, React Three Fiber + drei |
| Server | Node.js, Express 4, Mongoose 8, JWT, bcryptjs, Zod validation |
| Database | MongoDB (Atlas M0 free tier) |
| Hosting | Vercel: static client plus one serverless function for the API |

Money is stored and calculated in cents on the server. The client never sends a price; it sends product ids, variant ids and quantities, and the server recomputes every total.

## Design

Electric orange (`#FF5A1F`) on near-black, Space Grotesk for headings and Inter for body. The accent is one CSS custom property (`--accent` in `client/src/styles/index.css`), mirrored in `tailwind.config.js` as `accent`, so the whole site can be re-skinned from one value. Motion is restrained: scroll reveals, magnetic buttons, page transitions, and a 3D viewer that only loads on the product page.

## Project layout

```
client/            React app (Vite)
  src/pages/       25 storefront routes
  src/pages/admin/ 11 dashboard screens
  src/components/  UI, including three/ for the React Three Fiber shoe
  public/images/   product art
server/            Express API
  models/          Mongoose schemas
  controllers/     route logic
  routes/          the API surface
  services/        pricing, mailer
  scripts/seed.js  demo catalogue, coupons, reviews, accounts
api/index.js       Vercel serverless entry that mounts the Express app
```

## Run it locally

```bash
git clone https://github.com/Mariam899776/runner.git
cd runner
npm install
cp server/.env.example server/.env      # then fill in MONGODB_URI and JWT_SECRET
npm --prefix server run seed            # demo catalogue, coupons and accounts
npm run dev:api                         # API on http://localhost:5000
npm run dev:client                      # client on http://localhost:5173
```

The client talks to `/api` by default; set `VITE_API_URL` if the API lives elsewhere.

Without `MONGODB_URI` the API still boots and answers every data route with a clear `503 db_not_configured`, so a deployment can be verified before the database is wired.

## Environment variables

See `server/.env.example` for the full list with comments.

**Required**

| Variable | What it does |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Signs auth cookies; use a long random string |
| `CLIENT_ORIGIN` | Allowed CORS origin(s), comma separated |

**Optional integrations** — the app runs without them and says so on the screen that needs them, rather than pretending:

| Variable | Without it |
| --- | --- |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `VITE_STRIPE_PUBLISHABLE_KEY` | Card payment stays off; checkout offers cash on delivery only |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Admin product images are entered as URLs instead of uploaded files |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Order and password-reset emails are skipped and logged instead of sent. Password reset therefore needs SMTP to work end to end. |

## Deployment

The repo deploys to Vercel as one project: `npm run build` builds the client into `client/dist`, and `api/index.js` is the single serverless function behind `/api/*`.

1. Import the repo into Vercel.
2. Add the environment variables above (at minimum `MONGODB_URI` and `JWT_SECRET`) to Production and Preview.
3. Deploy. Then run the seed once against the production database: `MONGODB_URI=... ADMIN_PASSWORD=... npm --prefix server run seed`.

## Demo accounts

Created by the seed script with the passwords you pass in `ADMIN_PASSWORD` and `DEMO_PASSWORD`:

- Admin: `admin@runner.store`
- Customer: `demo@runner.store`

Demo coupons: `MOVE10` (10% off), `RUNFREE` (free shipping over $120).

## Security

- Passwords hashed with bcrypt (cost 12); sessions are a JWT in an HttpOnly, SameSite=Lax cookie, never in localStorage.
- Admin checks read the role from the database on every request, so a stale token cannot carry admin rights after a demotion.
- Every write is validated with Zod; all database input goes through Mongoose.
- Rate limits on auth, checkout, reviews, contact and the public API.
- Helmet security headers plus `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and HSTS set at the edge.
- Stock is decremented atomically with a conditional `$inc` and rolled back if any line fails, so two shoppers cannot buy the last pair.
- Order totals, coupon discounts and shipping are calculated on the server only.

## 3D models — what is honest here

The product viewer is real Three.js geometry rendered by React Three Fiber: a shoe built from actual meshes, with materials, contact shadows and drag-to-rotate. It is not a photograph of a licensed model, and it is not a flat CSS drawing pretending to be 3D. Each product carries a `model3d.url` field: point it at a licensed `.glb` and the viewer loads that file instead of the procedural shoe. The product photos in `client/public/images/products/` are openly licensed photographs of other makers' shoes, credited in `IMAGE-CREDITS.md`.

## Known limitations

These are the honest gaps in this build, written down rather than papered over:

- **Card payments, image uploads and email are coded but switched off.** They need `STRIPE_SECRET_KEY`, `CLOUDINARY_*` and `SMTP_*` in the environment. Until then checkout offers cash on delivery only, product images are set by URL, and order emails are logged instead of sent. The admin Settings screen reads these states from the server.
- **The catalogue is seven products, not thirty.** Each one has its own openly licensed, logo-free studio photograph and exactly one colourway named for the colour in that photo, so no swatch can show a different shoe and no two cards show the same pair. Free photo sources could not supply a larger set that met those rules; with an Unsplash or Pexels API key the catalogue can be grown properly. Credits are in `IMAGE-CREDITS.md`.
- **The 3D shoe is procedural geometry**, not a licensed scan. Each product has a `model3d.url` slot that loads a licensed `.glb` in its place.
- **The optional light theme is not built.** The store is dark only.
- **Arabic covers the interface** (navigation, buttons, common labels) with RTL layout, not every page's long-form copy.

## API reference

Base path `/api`. Every response is JSON: `{ "success": true, "data": ... }`, or `{ "success": false, "message": "..." }` on failure. Lists return `data` plus `meta` (`total`, `page`, `limit`, `pages`, `hasMore`). Auth is a JWT in an HttpOnly cookie set by the login endpoint; admin routes additionally require the account's role to be `admin`, checked in the database on every request.

**Auth**
| Method | Path | Notes |
| --- | --- | --- |
| POST | `/auth/register` | name, email, password. Sets the cookie. |
| POST | `/auth/login` | email, password. Sets the cookie. Rate limited. |
| POST | `/auth/logout` | Clears the cookie. |
| GET | `/auth/me` | Current user, addresses and summary. |
| POST | `/auth/forgot-password` | Emails a reset link when SMTP is configured. |
| POST | `/auth/reset-password` | token, password. |
| PATCH | `/auth/profile` | name, phone. |
| PATCH | `/auth/password` | currentPassword, newPassword. |
| POST/PATCH/DELETE | `/auth/addresses[/:addressId]` | Saved addresses. |
| POST | `/auth/merge-cart` | Merges the guest cart into the account after login. |
| GET | `/auth/summary` | Counts for the account dashboard. |

**Catalogue**
| Method | Path | Notes |
| --- | --- | --- |
| GET | `/products` | `q, category, brand, gender, color, size, rating, minPrice, maxPrice, onSale, inStock, sort, page, limit` |
| GET | `/products/:id` | Accepts an id or a slug. |
| GET | `/products/:id/related` | Same category, excluding itself. |
| GET | `/facets` | Colours, sizes and price range for the filter panel. |
| GET | `/search/suggestions` | Live search dropdown. |
| GET | `/categories`, `/brands`, `/promotions` | Public catalogue metadata. |
| POST | `/newsletter`, `/contact` | Validated, rate limited. |

**Cart and orders**
| Method | Path | Notes |
| --- | --- | --- |
| GET/POST | `/cart` | Read the cart, add a line (product, colour, size, qty). |
| PUT/DELETE | `/cart/:itemId` | Change quantity, remove a line. |
| DELETE | `/cart` | Empty the cart. |
| POST | `/coupons/validate` | Server-side discount calculation. |
| POST | `/orders` | Places an order: recomputes prices, reserves stock atomically, saves, clears the cart. COD, or card when Stripe is configured. |
| GET | `/orders/my-orders` | The signed-in customer's orders, including guest orders placed with the same email. |
| GET | `/orders/:id` | One order, owner or admin only. |
| PUT | `/orders/:id/cancel` | Cancels while the order is still cancellable and returns stock. |
| GET | `/orders/track?orderNumber=&email=` | Public tracking by order number and email. |

**Wishlist and reviews**
| Method | Path | Notes |
| --- | --- | --- |
| GET/POST | `/wishlist` | List, add. |
| DELETE | `/wishlist/:productId` | Remove. |
| GET | `/reviews/:productId` | Approved reviews, paginated. |
| POST | `/reviews/:productId` | Signed in only; one review per product per account; recalculates the product rating. |
| GET | `/reviews/mine/list` | The customer's own reviews. |

**Admin** (all require an admin account; a customer gets 403, an anonymous caller 401)
| Method | Path |
| --- | --- |
| GET | `/admin/dashboard` - revenue, orders, products, customers, pending, low stock, recent orders, best sellers |
| GET | `/admin/analytics?days=` - revenue by day, by category, top products, status mix |
| GET/PUT | `/admin/orders`, `/admin/orders/:id` - search, filter, status updates with history |
| GET/POST/PUT/DELETE | `/admin/products[/:id]` |
| GET/POST/PUT | `/admin/categories[/:id]`, `/admin/brands[/:id]` |
| GET/PUT | `/admin/customers`, `/admin/customers/:id/role` |
| GET/PUT | `/admin/reviews`, `/admin/reviews/:id` - moderation |
| GET/POST/PUT/DELETE | `/admin/coupons[/:id]` |
| GET/POST/PUT | `/admin/promotions[/:id]` |
| GET/PUT | `/admin/inventory`, `/admin/inventory/stock` |
| GET | `/admin/messages`, `/admin/settings` |
| POST | `/admin/uploads/sign` - signs a direct Cloudinary upload; answers 503 with the missing variable names when unconfigured |

**Health**
| Method | Path | Notes |
| --- | --- | --- |
| GET | `/health` | `{ status, db, time }`. Reports `db: not_configured` rather than crashing when `MONGODB_URI` is missing. |

## Tests

```bash
npm --prefix server test
```

Covers pricing and shipping rules, the unconfigured-database behaviour, JSON 404s and the admin guard.

## License

MIT.

## How this was built

Built by Mariam Shebl with an AI assistant as pair programmer: she set the requirements, the stack, the design direction and the review standard, and the assistant wrote code, ran it and reported back. Every commit is hers; nothing was generated without being run.
