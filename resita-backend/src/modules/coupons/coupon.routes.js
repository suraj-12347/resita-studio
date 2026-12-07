import { Router } from "express";
import authenticate from "../../middlewares/authenticate.js";
import authorize from "../../middlewares/authorize.js";
import validate from "../../middlewares/validate.js";
import asyncHandler from "../../utils/asyncHandler.js";
import { ROLES } from "../../constants/roles.js";
import {
  couponIdSchema,
  couponStatusSchema,
  createCouponSchema,
  listCouponsSchema,
  updateCouponSchema,
  validateCouponSchema,
} from "./coupon.validation.js";
import {
  createCouponController,
  couponStatusController,
  getCouponController,
  listCouponsController,
  updateCouponController,
  validateCouponController,
} from "./coupon.controller.js";

const router = Router();
router.use(authenticate);

/**
 * @openapi
 * tags:
 *   - name: Coupons
 *     description: Customer coupon validation and admin coupon management
 */

/**
 * @openapi
 * /api/v1/coupons/validate:
 *   post:
 *     summary: Validate a coupon against the authenticated customer's cart
 *     tags: [Coupons]
 *     security: [{ BearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code]
 *             properties:
 *               code: { type: string, example: WELCOME10 }
 *     responses:
 *       200: { description: Coupon discount quote }
 *       400: { description: Coupon not applicable }
 *       404: { description: Coupon not found or inactive }
 */
router.post("/validate", validate(validateCouponSchema), asyncHandler(validateCouponController));

router.use("/admin", authorize(ROLES.ADMIN));

/**
 * @openapi
 * /api/v1/coupons/admin:
 *   get:
 *     summary: List coupons (admin)
 *     tags: [Coupons]
 *     security: [{ BearerAuth: [] }]
 *   post:
 *     summary: Create coupon (admin)
 *     tags: [Coupons]
 *     security: [{ BearerAuth: [] }]
 */
router.get("/admin", validate(listCouponsSchema), asyncHandler(listCouponsController));
router.post("/admin", validate(createCouponSchema), asyncHandler(createCouponController));

/**
 * @openapi
 * /api/v1/coupons/admin/{couponId}:
 *   get:
 *     summary: Get coupon details (admin)
 *     tags: [Coupons]
 *     security: [{ BearerAuth: [] }]
 *   patch:
 *     summary: Update coupon (admin)
 *     tags: [Coupons]
 *     security: [{ BearerAuth: [] }]
 */
router.get("/admin/:couponId", validate(couponIdSchema), asyncHandler(getCouponController));
router.patch("/admin/:couponId", validate(updateCouponSchema), asyncHandler(updateCouponController));
router.patch("/admin/:couponId/status", validate(couponStatusSchema), asyncHandler(couponStatusController));

export default router;
