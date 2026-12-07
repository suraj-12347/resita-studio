import express from "express";
import authenticate from "../../middlewares/authenticate.js";
import validate from "../../middlewares/validate.js";
import asyncHandler from "../../utils/asyncHandler.js";
import {
  createGatewayOrderController,
  razorpayWebhookController,
  verifyPaymentController,
} from "./payment.controller.js";
import {
  createGatewayOrderSchema,
  verifyPaymentSchema,
} from "./payment.validation.js";

/**
 * @openapi
 * tags:
 *   - name: Payments
 *     description: Razorpay payment initiation and verification
 *
 * /api/v1/payments/orders/{orderId}/razorpay:
 *   post:
 *     summary: Create or reuse a Razorpay gateway order for an existing order
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       201:
 *         description: Razorpay order created
 *       400:
 *         description: Order is not an online-payment order
 *       404:
 *         description: Order not found
 *
 * /api/v1/payments/verify:
 *   post:
 *     summary: Verify Razorpay checkout signature and confirm order
 *     tags: [Payments]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [razorpay_order_id, razorpay_payment_id, razorpay_signature]
 *             properties:
 *               razorpay_order_id: { type: string }
 *               razorpay_payment_id: { type: string }
 *               razorpay_signature: { type: string }
 *     responses:
 *       200:
 *         description: Payment verified and order confirmed
 *       400:
 *         description: Invalid signature
 *
 * /api/v1/payments/webhook:
 *   post:
 *     summary: Razorpay server-to-server webhook
 *     tags: [Payments]
 *     description: Configure this URL in Razorpay Dashboard and subscribe to payment.captured, payment.failed, and order.paid.
 *     responses:
 *       200:
 *         description: Webhook received
 *       400:
 *         description: Invalid webhook signature
 */

const router = express.Router();

router.post(
  "/webhook",
  asyncHandler(razorpayWebhookController)
);

router.use(authenticate);

router.post(
  "/orders/:orderId/razorpay",
  validate(createGatewayOrderSchema),
  asyncHandler(createGatewayOrderController)
);

router.post(
  "/verify",
  validate(verifyPaymentSchema),
  asyncHandler(verifyPaymentController)
);

export default router;
