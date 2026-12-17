# RUNNER security audit

Independent assessment of the deployed store at https://runner-roan-seven.vercel.app and the code in
this repository. Every test below was run against the live deployment on 2026-12-17/18 using curl and
two controlled customer accounts (`audit.a@runner.test`, `audit.b@runner.test`) created for the audit.
No real customer data was touched. There is no production payment account, so card payment was never
exercised end to end - that is stated again under "Remaining risks".

## Summary

20 test points, 4 confirmed defects, 1 incomplete integration, 15 tests passed with the expected secure
behaviour. All confirmed defects are fixed and re-tested; the before/after for each is in its entry.

| # | Test point | Result |
|---|---|---|
| 1 | Unauthenticated access to protected APIs | Pass - 401 on every protected route |
| 2 | Customer reaching admin endpoints | Pass - 403 on all admin routes |
| 3 | Customer changing their own role | Pass - role ignored, stays `customer` |
| 4 | Customer modifying another customer's profile/address | Pass - 404, other account untouched |
| 5 | Customer reading or cancelling another customer's order | Pass - 403 "That order is not yours" |
| 6 | Customer manipulating product prices | Pass - server prices the order from the catalogue |
| 7 | Negative or zero quantity | Pass - 400, `qty >= 1` |
| 8 | Bypassing stock validation | Pass - 409 sold out, atomic conditional decrement |
| 9 | Unauthorised product CRUD | Pass - 403 for customers, 401 anonymous |
| 10 | NoSQL injection | Pass - zod rejects objects in string fields |
| 11 | Malicious file upload | Pass (nothing to upload to) - no upload endpoint; Cloudinary signing is admin-only and unconfigured |
| 12 | JWT validation | Pass - tampered, unsigned and forged tokens are all rejected |
| 13 | Passwords and secrets exposed | Pass - no hash in any response, no secret in the client bundle |
| 14 | Forged payment confirmation | Not applicable - no payment endpoint exists (see F4) |
| 15 | Duplicate orders or payments | Not proven - see F5 |
| 16 | Brute force | Pass - 429 after 12 failed logins from one address |
| 17 | Mass assignment | Pass - `role` in the body is ignored on register and on profile update |
| 18 | Sensitive error messages | Fixed (F1) - malformed JSON no longer 500s |
| 19 | Unauthorised inventory changes | Pass - 403 |
| 20 | Unsafe database queries | Pass - every input is zod-validated, queries are parameterised |

## Findings

### F1 - Malformed JSON body returned a 500 instead of a 400

- **Vulnerability:** An unparseable JSON body produced an unhandled server error rather than a client error.
- **Severity:** Low.
- **Reproduction:** `curl -X POST /api/auth/login -H 'content-type: application/json' --data-binary '{"a":'`
- **Affected endpoint/file:** every JSON route; `server/middleware/error.js`.
- **Expected:** 400 with a message about the body.
- **Actual (before):** `500 {"success":false,"message":"Something went wrong on our side."}`
- **After the fix:** `400 {"success":false,"message":"That request body is not valid JSON."}`
- **Remediation applied:** the error handler now maps `entity.parse.failed` to 400.

### F2 - A cross-origin request from an unlisted origin produced a 500

- **Vulnerability:** The CORS origin callback threw, so a request from any origin outside the allow-list
  returned a server error. The browser still could not read the response (no `Access-Control-Allow-Origin`),
  so no data leaked, but the server error is wrong behaviour and is trivially triggerable by anyone.
- **Severity:** Low.
- **Reproduction:** `curl -i /api/products -H 'Origin: https://evil.example'` and the matching `OPTIONS` preflight.
- **Affected endpoint/file:** all `/api` routes; `server/app.js`.
- **Expected:** the request is served without CORS headers, so the browser blocks the read.
- **Actual (before):** `HTTP 500` on both the preflight and the simple request.
- **After the fix:** `HTTP 200` with no `Access-Control-Allow-Origin` header, preflight included.
- **Remediation applied:** `callback(null, false)` instead of `callback(new Error(...))`.

### F3 - No Content-Security-Policy on the storefront

- **Vulnerability:** The SPA shipped without a CSP, so any injected markup would have been free to load
  third-party scripts.
- **Severity:** Low to Medium (defence in depth; no injection was found - React escapes everything and
  the codebase has no `dangerouslySetInnerHTML`).
- **Reproduction:** `curl -I https://runner-roan-seven.vercel.app/` and read the headers.
- **Affected endpoint/file:** the static SPA; `vercel.json`.
- **Expected:** a restrictive CSP.
- **Actual (before):** no CSP header at all.
- **After the fix:** `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`.
- **Remediation applied:** header added in `vercel.json`; the store was re-loaded afterwards and renders
  normally (no CSP violations).

### F4 - Card payment is not implemented (incomplete integration, not a vulnerability)

- **Vulnerability:** None exploitable: `/api/payments/intent` and `/api/payments/webhook` do not exist
  (404), and `POST /api/orders` refuses `paymentMethod: "stripe"` with a clear message. Because there is
  no payment endpoint, there is also nothing to forge - but that also means the card-payment half of the
  specification is missing.
- **Severity:** Informational / incomplete integration.
- **Reproduction:** `curl -X POST /api/payments/webhook -d '{...forged...}'` -> 404.
  `curl -X POST /api/orders -d '{"paymentMethod":"stripe", ...}'` -> 400 "Card payment is not configured".
- **Affected endpoint/file:** `server/controllers/orderController.js` (references a route that does not exist).
- **Expected:** a Stripe intent endpoint plus a webhook that verifies the signature before marking an order paid.
- **Actual:** cash on delivery only.
- **Recommended remediation:** implement the two routes behind `STRIPE_SECRET_KEY` and
  `STRIPE_WEBHOOK_SECRET`, verifying `stripe.webhooks.constructEvent` before any status change. Until then
  the UI must keep offering COD only, which it does.

### F5 - No idempotency on order creation (not proven, but no guard exists)

- **Vulnerability:** `POST /api/orders` has no idempotency key, so a double-submitted checkout is expected
  to create two orders. My attempt to prove it hit stock exhaustion on the test product first (the second
  identical request returned 409 "just sold out"), so this is reported as unproven rather than confirmed.
- **Severity:** Low.
- **Reproduction:** submit the same valid order body twice in a row on a product with stock to spare.
- **Affected endpoint/file:** `server/controllers/orderController.js`.
- **Expected:** one order per checkout attempt.
- **Actual:** unconfirmed; no de-duplication logic exists.
- **Recommended remediation:** accept an `Idempotency-Key` header, store it on the order with a unique
  index, and return the existing order when the key repeats.

### F6 - `/api/auth/me` answers 200 with `user: null` for a tampered token

- **Vulnerability:** None: the request is treated as signed out, which is the intended design, and every
  protected route still rejects the token. It is listed for completeness because a 200 can look like a
  successful authentication in a log.
- **Severity:** Informational.
- **Reproduction:** truncate the last character of the JWT signature and call `GET /api/auth/me`.
- **Expected:** either 200 with `user: null` (chosen design) or 401.
- **Actual:** 200 with `user: null`; `GET /api/admin/dashboard` with the same token returns 401.
- **Remediation:** none required; note it if you ever build log-based alerting.

### F7 - Admins had no way to remove a customer account or a test order

- **Vulnerability:** Not a vulnerability, but an operational gap that made audit cleanup impossible.
- **Severity:** Informational.
- **Reproduction:** `DELETE /api/admin/customers/<id>` returned 404 before the change.
- **Affected endpoint/file:** `server/routes/index.js`, `server/controllers/adminController.js`.
- **Expected:** an admin can remove a spam or test account without touching real order history.
- **Actual (before):** no route.
- **After:** `DELETE /api/admin/customers/:id` (admin only, refuses admins and self; order history is kept
  and detached from the person) and `DELETE /api/admin/orders/:id` (admin only).

## Tests that passed, with the evidence

- **Unauthenticated access:** `GET /api/admin/dashboard`, `/api/cart`, `/api/orders/my-orders`,
  `/api/admin/inventory` -> 401; `POST /api/admin/products` -> 401.
- **Customer to admin:** dashboard, orders, customers, product create and product delete -> 403
  "This area is for store admins." The role is re-read from the database on every admin request, so a stale
  token cannot carry an old role.
- **Role escalation:** `PATCH /api/auth/profile {"role":"admin"}` -> 200 with `role: "customer"`;
  `POST /api/auth/register {"role":"admin"}` -> created as `customer`. zod strips unknown keys.
- **Another customer's data:** order read and cancel -> 403; address patch and delete -> 404 "That address
  is not saved on your account"; cart item update and delete -> 404 "That item is not in your cart"; the
  victim's cart was unchanged afterwards.
- **Price tampering:** an order line carrying `price: 1` and `name: "Free"` was priced at the catalogue
  price ($179.00), not the client's.
- **Quantity:** `qty: -3` and `qty: 0` -> 400 "Number must be greater than or equal to 1"; `qty: 9999` -> 400
  "less than or equal to 10".
- **Stock:** ordering more than a variant holds -> 409, and the reservation is a single conditional
  `$inc` with `stock: { $gte: qty }`, so two concurrent buyers cannot both take the last pair.
- **NoSQL injection:** `{"email":{"$ne":null}}` and `{"email":{"$gt":""}}` on login -> 400 "Expected string,
  received object"; `?category[$ne]=null` on the product list -> 400; `?q=[^a]` searched literally and
  returned no results (no regex injection).
- **JWT:** tampered signature -> treated as signed out and rejected on protected routes; unsigned `alg: none`
  token -> 403 at the edge, never reaching the API; token with `role: admin` signed with a guessed key -> 401.
- **Secrets:** `/api/auth/me` returns id, name, email, role, phone, addresses, createdAt - no hash, no
  tokens; the client bundle contains no `JWT_SECRET`, `mongodb+srv`, `sk_live` or `api_secret` string.
- **Brute force:** 24 wrong passwords -> 401 twelve times, then 429 for the rest. The limiter covers
  register, login, forgot and reset password.
- **Errors:** invalid ObjectId -> 400 "That identifier is not valid."; unknown route -> 404; oversized body
  -> 413; unhandled errors return a generic message, with the real message shown only to signed-in admins.
- **Uploads:** `POST /api/admin/uploads/sign` -> 401 anonymous, 403 as a customer; with no Cloudinary keys
  configured the route answers 503 rather than pretending.
- **Inventory:** `PUT /api/admin/inventory/stock` as a customer -> 403.
- **Reviews:** a second review for the same product -> 409; a review containing `<script>` and
  `onerror=` was stored as text and rendered escaped (React escapes; there is no `dangerouslySetInnerHTML`
  anywhere in the client).

## Scores

| Category | Score | Evidence |
|---|---|---|
| Authentication | 8/10 | bcrypt (cost 12), httpOnly SameSite cookie, JWT with expiry, hashed reset tokens, 429 after 12 failed logins. Missing: MFA, per-account lockout (the limiter is per IP), and `/auth/me` answering 200 to a bad token. |
| Authorization | 9/10 | Every admin route re-reads the role from the database; ownership checks on orders, addresses and cart items all tested and refused correctly. |
| CRUD security | 9/10 | All writes are admin-gated and zod-validated; mass assignment blocked on register and profile; server-side pricing and stock. |
| Database security | 8/10 | No string-built queries, zod-validated inputs, no credentials in the client. Not tested: replica-set failover, field-level encryption (none), backup policy. |
| API security | 8/10 | helmet, CORS now refuses cleanly, CSP added, rate limits on auth, checkout, writes and contact, 200 kb body cap. Missing: API versioning, per-user quotas. |
| Payment security | 3/10 | Nothing to attack because no payment integration exists; COD only. No forged payment was possible, but the card flow in the specification is not built. |
| File upload security | 6/10 | No upload endpoint in the API at all; the only upload path is a Cloudinary signature that is admin-only and unconfigured, so the upload path itself is untested. |
| Frontend security | 8/10 | CSP now set, React escaping everywhere, tokens in httpOnly cookies, no secrets in the bundle. Missing: subresource integrity, and the CSP still needs `unsafe-inline` for styles. |
| Logging and monitoring | 4/10 | Morgan request logs to stdout only; no audit trail of admin actions, no alerting, no failed-login record beyond the limiter counter. |
| Overall application security | 7/10 | Strong authentication, authorization and input handling, verified by test. Held back by the missing payment integration, no audit logging, and the low-severity defects above (now fixed). |

## Remaining risks and incomplete integrations

1. **Stripe is not integrated.** No intent or webhook route exists. When it is added, the webhook must verify
   the signature before changing an order's payment status, and must be idempotent.
2. **No audit log.** Admin actions (role change, product delete, order status) are not recorded anywhere
   beyond the request line. A store that takes money should record who changed what.
3. **Rate limiting is per IP and in memory.** On serverless it resets with each cold start, and it does not
   stop a distributed attack. A shared store (Redis or a hosted limiter) is needed for that.
4. **No MFA and no per-account lockout** for the admin account, which is the highest-value target.
5. **Email is not configured** (no SMTP credentials): password reset and order confirmation messages are
   generated but not delivered.
6. **Cloudinary is not configured**: image upload signing returns 503; product images are set by URL.
7. **Order idempotency** is missing (F5), so a double-submitted checkout can duplicate an order.
8. **The demo store has no real payment account**, so no test of a paid order, a refund or a chargeback was
   possible.
