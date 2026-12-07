
import express from "express";
import { env } from "../config/env.js";

import otpRoutes from "../modules/otp/otp.routes.js";
import authRoutes from "../modules/auth/auth.routes.js";
import userRoutes from "../modules/users/user.routes.js";
import categoryRoutes from "../modules/categories/category.routes.js";
import productRoutes from "../modules/products/product.routes.js";
import cartRoutes from "../modules/cart/cart.routes.js";
import wishlistRoutes from "../modules/wishlist/wishlist.routes.js";
import addressRoutes from "../modules/addresses/address.routes.js";
import orderRoutes from "../modules/orders/order.routes.js";
import paymentRoutes from "../modules/payments/payment.routes.js";
import couponRoutes from "../modules/coupons/coupon.routes.js";
import inventoryRoutes from "../modules/inventory/inventory.routes.js";
import reviewRoutes from "../modules/reviews/review.routes.js";
import uploadRoutes from "../modules/uploads/upload.routes.js";
import notificationRoutes from "../modules/notifications/notification.routes.js";
import adminRoutes from "../modules/admin/admin.routes.js";





const router = express.Router();

/**
 * @openapi
 * /api/v1/health:
 *   get:
 *     summary: Check API health
 *     description: Checks whether the Resita Studio API server is running.
 *     tags:
 *       - Health
 *     responses:
 *       200:
 *         description: API is running successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Resita Studio API is running
 *                 environment:
 *                   type: string
 *                   example: development
 */
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Resita Studio API is running",
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// OTP routes
router.use("/otp", otpRoutes);

// Auth routes
router.use("/auth", authRoutes);

// User routes
router.use("/users", userRoutes);

// Category routes
router.use("/categories", categoryRoutes);

// Product routes
router.use("/products", productRoutes);

// Cart routes
router.use("/cart", cartRoutes);

// Wishlist routes
router.use("/wishlist", wishlistRoutes);
// Address routes
router.use("/addresses", addressRoutes);

// Order routes
router.use("/orders", orderRoutes);

// Payment routes
router.use("/payments", paymentRoutes);
router.use("/coupons", couponRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/reviews", reviewRoutes);
router.use("/uploads", uploadRoutes);
router.use("/notifications", notificationRoutes);
router.use("/admin", adminRoutes);
export default router;
