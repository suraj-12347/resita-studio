# Resita Studio Backend

Node.js 22+, Express 5, MongoDB/Mongoose, Zod validation, JWT access tokens, OTP login, Razorpay payments and local image uploads.

## 1. Install

```powershell
npm install
Copy-Item .env.example .env
```

Fill `.env`. Never commit or share the real `.env` file.

## 2. MongoDB requirement

Order placement, inventory reservation, coupon reservation and payment capture use MongoDB transactions. A standalone MongoDB server is not sufficient: use a replica set (local `rs0` is supported) or a replica-set-enabled managed cluster.

Example local URI:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/resita_studio?replicaSet=rs0
```

## 3. Start

```powershell
npm run dev
```

- API: `http://localhost:5000/api/v1`
- Health: `http://localhost:5000/api/v1/health`
- Swagger: `http://localhost:5000/api-docs`

## 4. Admin account

The authentication flow is OTP-based; admin accounts do not use a password.

Set exactly one identifier in `.env`:

```env
ADMIN_NAME=Resita Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PHONE=
```

Then run:

```powershell
npm run create:admin
```

The script creates or promotes the account matching that identifier to the `admin` role and marks that contact verified. Protect the mailbox/phone used for this account.

## 5. Database indexes / migration

```powershell
npm run migrate
```

This backfills product review summary defaults and calls `createIndexes()` for registered models. It does not drop existing indexes.

## 6. Main API modules

| Prefix | Purpose |
|---|---|
| `/otp`, `/auth`, `/users` | OTP authentication, sessions and profiles |
| `/categories`, `/products` | Catalog |
| `/cart`, `/wishlist` | Customer cart and wishlist |
| `/addresses` | Customer addresses |
| `/orders` | Checkout, order history, cancellation, admin status changes |
| `/payments` | Razorpay order creation, verification and webhook |
| `/coupons` | Coupon quote and admin coupon management |
| `/inventory` | Stock overview, movement history and stock adjustment |
| `/reviews` | Verified-purchase reviews and admin moderation |
| `/uploads` | Review image uploads |
| `/notifications` | Admin-only email/SMS diagnostic sends |
| `/admin` | Dashboard, sales overview and customer management |

All API routes are mounted under `API_PREFIX`.

## 7. Coupon checkout behavior

- Customer validates a coupon against the current cart using `POST /api/v1/coupons/validate`.
- Checkout accepts optional `couponCode` in the order request body.
- Coupon calculation is repeated on the server during order creation; frontend totals are never trusted.
- COD redemption is consumed when the order is placed; cancellation releases the redemption.
- Razorpay redemption stays reserved until verified capture/webhook.
- Unpaid Razorpay orders expire after 30 minutes. The cleanup job cancels the order, restores reserved stock and releases the coupon reservation.
- A payment captured after an order has already been cancelled is not automatically refunded by this backend. Reconcile/refund it from the Razorpay dashboard or add an explicit refund workflow before production.

## 8. Reviews

Only customers with a delivered order containing the product can submit a review. New reviews are pending until an admin approves them. Only approved reviews appear publicly and contribute to `Product.averageRating` and `Product.reviewCount`.

For review images:
1. `POST /api/v1/uploads/review-images` with multipart field `images` (up to 5 images).
2. Use returned `data.images[].url` values in `POST /api/v1/reviews`.

## 9. Image storage

Current implementation uses local disk storage under `uploads/` and serves it at `/uploads/...`. This is suitable for local development or a persistent server disk. Do not rely on ephemeral container storage for production deployment; use a durable volume or replace the storage adapter with S3/R2/Cloudinary before deployment. Uploaded files are not included in source control.

Accepted MIME types: JPEG, PNG, WEBP, GIF. Maximum file size: 5 MB per image.

## 10. Email and SMS

- SMTP settings are read from `SMTP_*` and `EMAIL_FROM`.
- In development, missing SMTP configuration prints email content to the server console.
- SMS defaults to `SMS_PROVIDER=console` in development.
- `SMS_PROVIDER=http` sends JSON `{ to, message, senderId }` to `SMS_API_URL` with a Bearer API key. This is a generic adapter contract; confirm your SMS vendor accepts this payload or adapt `src/providers/sms/sms.provider.js`.
- Production must use real SMTP and an approved SMS gateway. Console delivery is disabled in production.

## 11. Background jobs

The server starts a lightweight in-process cleanup scheduler after connecting to MongoDB. It runs every 60 seconds:
- deletes expired OTP challenges,
- deletes expired/revoked sessions,
- expires unpaid Razorpay orders after 30 minutes.

MongoDB TTL indexes remain configured for OTP and session expiry. For multi-instance production deployment, run cleanup as a single worker or use a distributed lock; each app instance otherwise runs its own scheduler.

## 12. Tests

```powershell
npm test
```

The provided test suite currently contains OTP integration coverage and requires a working test MongoDB connection. Coupon, reviews, payments, and browser/frontend end-to-end scenarios are intentionally scheduled for the later integrated testing phase.

## 13. Important production checklist

- Set strong secrets and production CORS origin.
- Configure live Razorpay credentials and webhook secret; webhook endpoint:
  `POST /api/v1/payments/webhook`
- Configure persistent image storage.
- Configure SMTP and SMS provider.
- Use HTTPS.
- Configure MongoDB backups and monitoring.
- Review refund handling for late payment captures and returns.
- Run integration tests against staging before launch.
- Do not expose `.env`, tokens, OTPs, webhook secrets or database credentials.
