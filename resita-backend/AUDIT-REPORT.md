# Source audit and ZIP changes

Audit input: the uploaded `storage.zip`.

## Existing modules preserved

The uploaded source already contained OTP/auth, users, products, categories, cart, wishlist, addresses, orders, payments, coupons, and inventory modules. Existing models, route names, and folder conventions were retained.

## Changes made

1. **Coupons:** integrated optional `couponCode` into order creation; recalculates discount from database cart prices; reserves coupon usage transactionally; redeems Razorpay reservations on verified capture/webhook; releases coupon usage on order cancellation.
2. **Reviews:** added verified-delivery purchase checks, one review per product/order/user, pending moderation, public approved-review listing, admin moderation, and product rating summary fields.
3. **Uploads:** added authenticated review-image upload endpoint using existing Multer local-disk approach. Existing category/product upload middleware remains in place.
4. **Notifications:** added order-placed and payment-captured email/SMS notifications; added admin-only diagnostic send endpoints; implemented a generic HTTP SMS gateway adapter.
5. **Admin:** added dashboard summary, daily paid-sales aggregation, customer listing and customer status management. Existing product/category/coupon/inventory/order admin APIs remain.
6. **Background jobs:** added periodic expired OTP/session cleanup and 30-minute unpaid Razorpay order expiry. Expiry cancels the order, restores stock through the existing cancellation service and releases coupon reservations.
7. **Scripts:** added admin bootstrap and non-destructive model-index migration scripts.
8. **Final configuration:** added `.env.example`, root README, `.gitignore`, module documentation, and npm scripts.

## Static checks performed

- All JavaScript files passed `node --check`.
- All relative JavaScript imports resolve to files in the project.
- Full runtime import and database integration tests were not run because this uploaded source archive does not include `node_modules`, a `package-lock.json`, or a test database connection in this build environment.

## Important deployment notes

- Run `npm install` after extracting. The uploaded archive did not contain `package-lock.json`, so npm will generate one from the supplied `package.json`.
- MongoDB replica set is required for transactions.
- Local uploads are stored on disk. Use persistent disk or durable object storage for production.
- The SMS HTTP adapter expects JSON `{ to, message, senderId }` and a Bearer API key; adapt it to the exact SMS vendor contract.
- A late Razorpay capture after an order has already expired/cancelled is not automatically refunded. Reconcile/refund such cases before production launch.
- Background jobs run in each app process. For multiple production instances, move them to a single worker or add distributed locking.
- Detailed frontend/Postman integration testing remains pending, as requested.
