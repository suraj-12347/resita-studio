import express from "express";

import authenticate from "../../middlewares/authenticate.js";
import authorize from "../../middlewares/authorize.js";
import validate from "../../middlewares/validate.js";
import { ROLES } from "../../constants/roles.js";
import asyncHandler from "../../utils/asyncHandler.js";

import {
  cancelMyOrderController,
  createOrderController,
  getAllOrdersController,
  getMyOrderByIdController,
  getMyOrdersController,
  updateOrderStatusController,
} from "./order.controller.js";

import {
  cancelOrderSchema,
  createOrderSchema,
  listOrdersSchema,
  orderIdSchema,
  updateOrderStatusSchema,
} from "./order.validation.js";

/**
 * @openapi
 * tags:
 *   - name: Orders
 *     description: Customer order placement and order history
 *   - name: Admin Orders
 *     description: Admin order listing and fulfillment management
 */

/**
 * @openapi
 * /api/v1/orders:
 *   post:
 *     summary: Place an order from the authenticated customer's cart
 *     tags: [Orders]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [addressId, paymentMethod]
 *             properties:
 *               addressId: { type: string, example: "65f000000000000000000001" }
 *               paymentMethod: { type: string, enum: [cod, razorpay] }
 *               couponCode: { type: string, maxLength: 40, example: "WELCOME10" }
 *               notes: { type: string, maxLength: 1000 }
 *     responses:
 *       201:
 *         description: Order placed successfully
 *       400:
 *         description: Cart is empty or request validation failed
 *       409:
 *         description: Product or stock is no longer available
 *   get:
 *     summary: Get the authenticated customer's orders
 *     tags: [Orders]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10, maximum: 100 }
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *       - in: query
 *         name: paymentStatus
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Orders fetched successfully
 *
 * /api/v1/orders/{orderId}:
 *   get:
 *     summary: Get one of the authenticated customer's orders
 *     tags: [Orders]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Order fetched successfully
 *       404:
 *         description: Order not found
 *
 * /api/v1/orders/{orderId}/cancel:
 *   patch:
 *     summary: Cancel an eligible unpaid order and restore stock
 *     tags: [Orders]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reason]
 *             properties:
 *               reason: { type: string, example: "Ordered by mistake" }
 *     responses:
 *       200:
 *         description: Order cancelled and stock restored
 *       409:
 *         description: Order cannot be cancelled
 *
 * /api/v1/orders/admin/all:
 *   get:
 *     summary: Get all customer orders (admin only)
 *     tags: [Admin Orders]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: All orders fetched successfully
 *       403:
 *         description: Forbidden
 *
 * /api/v1/orders/admin/{orderId}/status:
 *   patch:
 *     summary: Update order fulfillment status (admin only)
 *     tags: [Admin Orders]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [confirmed, processing, shipped, out_for_delivery, delivered, returned]
 *               trackingNumber: { type: string, nullable: true }
 *               shippingProvider: { type: string, nullable: true }
 *     responses:
 *       200:
 *         description: Order status updated successfully
 *       409:
 *         description: Invalid status transition
 */

const router = express.Router();

router.use(authenticate);

// Customer routes
router.post(
  "/",
  validate(createOrderSchema),
  asyncHandler(createOrderController)
);

router.get(
  "/",
  validate(listOrdersSchema),
  asyncHandler(getMyOrdersController)
);

router.get(
  "/:orderId",
  validate(orderIdSchema),
  asyncHandler(getMyOrderByIdController)
);

router.patch(
  "/:orderId/cancel",
  validate(cancelOrderSchema),
  asyncHandler(cancelMyOrderController)
);

// Admin routes
router.get(
  "/admin/all",
  authorize(ROLES.ADMIN),
  validate(listOrdersSchema),
  asyncHandler(getAllOrdersController)
);

router.patch(
  "/admin/:orderId/status",
  authorize(ROLES.ADMIN),
  validate(updateOrderStatusSchema),
  asyncHandler(updateOrderStatusController)
);

export default router;
