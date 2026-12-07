
import mongoose from "mongoose";

import Payment from "../../models/Payment.model.js";
import Order from "../../models/Order.model.js";
import Cart from "../../models/Cart.model.js";
import ApiError from "../../utils/ApiError.js";
import { redeemCouponForOrder } from "../coupons/coupon.service.js";
import { notifyPaymentCaptured } from "../notifications/notification.service.js";

import {
  createRazorpayOrder,
  fetchRazorpayPayment,
  getRazorpayKeyId,
  verifyCheckoutSignature,
  verifyWebhookSignature,
} from "../../providers/payments/razorpay.provider.js";

const publicPayment = (payment) => ({
  id: String(payment._id),
  orderId: String(payment.order),
  method: payment.method,
  gateway: payment.gateway,
  amount: payment.amount,
  currency: payment.currency,
  status: payment.status,
  razorpayOrderId: payment.razorpayOrderId || null,
});

// Remove only the cart lines captured when the order was placed.
// Items added to the cart afterwards are preserved.
const clearOrderedCartItems = async (order, session) => {
  if (!order.cartItemIds?.length) return;

  await Cart.updateOne(
    { user: order.user },
    {
      $pull: {
        items: {
          _id: { $in: order.cartItemIds },
        },
      },
    },
    { session }
  );
};

const validateGatewayPayment = ({ gatewayPayment, payment }) => {
  if (!gatewayPayment) {
    throw new ApiError(400, "Razorpay payment details could not be retrieved");
  }

  if (gatewayPayment.orderId !== payment.razorpayOrderId) {
    throw new ApiError(400, "Payment does not belong to this Razorpay order");
  }

  if (gatewayPayment.amount !== Math.round(payment.amount * 100)) {
    throw new ApiError(400, "Payment amount does not match the order amount");
  }

  if (
    String(gatewayPayment.currency).toUpperCase() !==
    String(payment.currency).toUpperCase()
  ) {
    throw new ApiError(400, "Payment currency does not match");
  }

  if (!gatewayPayment.captured || gatewayPayment.status !== "captured") {
    throw new ApiError(409, "Payment has not been captured by Razorpay");
  }
};

// CREATE / REUSE RAZORPAY ORDER
export const createGatewayOrder = async (userId, orderId) => {
  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  if (order.paymentMethod !== "razorpay") {
    throw new ApiError(400, "This order does not use online payment");
  }

  if (order.paymentStatus === "paid" || order.orderStatus === "confirmed") {
    throw new ApiError(409, "This order has already been paid or confirmed");
  }

  if (!["pending_payment", "pending"].includes(order.orderStatus)) {
    throw new ApiError(409, "This order is not eligible for payment");
  }

  let payment = await Payment.findOne({
    order: order._id,
    user: userId,
    method: "razorpay",
  })
    .sort({ createdAt: -1 })
    .select("+razorpayOrderId");

  // Reuse the pending payment created during createOrder().
  // Do not create a duplicate payment record.
  if (payment?.status === "pending" && payment.razorpayOrderId) {
    return {
      payment: publicPayment(payment),
      razorpay: {
        keyId: getRazorpayKeyId(),
        orderId: payment.razorpayOrderId,
        amount: Math.round(payment.amount * 100),
        currency: payment.currency,
      },
    };
  }

  // A failed attempt gets a new Payment record on retry.
  if (!payment || payment.status !== "pending") {
    [payment] = await Payment.create([
      {
        order: order._id,
        user: userId,
        method: "razorpay",
        gateway: "razorpay",
        amount: order.totalAmount,
        currency: "INR",
        status: "pending",
      },
    ]);
  }

  // The Razorpay API call is intentionally outside MongoDB transactions.
  try {
    const gatewayOrder = await createRazorpayOrder({
      amount: payment.amount,
      currency: payment.currency,
      receipt: String(order.orderNumber).slice(0, 40),
      notes: {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
        paymentId: String(payment._id),
      },
    });

    payment.razorpayOrderId = gatewayOrder.id;
    payment.gateway = "razorpay";
    await payment.save();

    return {
      payment: publicPayment(payment),
      razorpay: {
        keyId: getRazorpayKeyId(),
        orderId: gatewayOrder.id,
        amount: gatewayOrder.amount,
        currency: gatewayOrder.currency,
      },
    };
  } catch (error) {
    payment.status = "failed";
    payment.failureReason = String(
      error.message || "Gateway order creation failed"
    ).slice(0, 500);

    await payment.save().catch(() => {});
    throw error;
  }
};

// VERIFY CHECKOUT PAYMENT
export const verifyPayment = async (userId, payload) => {
  const payment = await Payment.findOne({
    user: userId,
    method: "razorpay",
    razorpayOrderId: payload.razorpay_order_id,
  }).select("+razorpayOrderId +razorpayPaymentId +razorpaySignature");

  if (!payment) {
    throw new ApiError(404, "Payment attempt not found");
  }

  const order = await Order.findOne({
    _id: payment.order,
    user: userId,
  });

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  if (payment.status === "paid" && order.paymentStatus === "paid") {
    return {
      payment: publicPayment(payment),
      order,
    };
  }

  if (payment.status === "failed") {
    throw new ApiError(409, "This payment attempt has already failed");
  }

  const signatureValid = verifyCheckoutSignature({
    razorpayOrderId: payload.razorpay_order_id,
    razorpayPaymentId: payload.razorpay_payment_id,
    razorpaySignature: payload.razorpay_signature,
  });

  if (!signatureValid) {
    throw new ApiError(400, "Invalid payment signature");
  }

  // Never trust only the frontend checkout response.
  // Confirm capture, amount and currency with Razorpay.
  const gatewayPayment = await fetchRazorpayPayment(
    payload.razorpay_payment_id
  );

  validateGatewayPayment({ gatewayPayment, payment });

  const session = await mongoose.startSession();
  let result;
  let shouldNotifyPayment = false;

  try {
    await session.withTransaction(async () => {
      shouldNotifyPayment = false;
      const currentPayment = await Payment.findById(payment._id)
        .select("+razorpayOrderId +razorpayPaymentId +razorpaySignature")
        .session(session);

      const currentOrder = await Order.findById(order._id).session(session);

      if (!currentPayment || !currentOrder) {
        throw new ApiError(404, "Payment or order record not found");
      }

      // Idempotency: webhook and checkout verification may race.
      if (
        currentPayment.status === "paid" &&
        currentOrder.paymentStatus === "paid"
      ) {
        result = {
          payment: publicPayment(currentPayment),
          order: currentOrder,
        };
        return;
      }

      if (currentPayment.status === "failed") {
        throw new ApiError(409, "This payment attempt has already failed");
      }

      if (
        currentOrder.orderStatus === "cancelled" ||
        currentOrder.orderStatus === "returned"
      ) {
        throw new ApiError(
          409,
          "This order is no longer eligible for payment. Contact support."
        );
      }

      shouldNotifyPayment = currentPayment.status !== "paid" && currentOrder.paymentStatus !== "paid";
      currentPayment.razorpayPaymentId = payload.razorpay_payment_id;
      currentPayment.razorpaySignature = payload.razorpay_signature;
      currentPayment.status = "paid";
      currentPayment.paidAt = new Date();
      currentPayment.failureReason = null;

      currentOrder.paymentStatus = "paid";
      currentOrder.orderStatus = "confirmed";

      await currentPayment.save({ session });
      await currentOrder.save({ session });

      if (currentOrder.coupon) {
        await redeemCouponForOrder(currentOrder._id, session);
      }

      await clearOrderedCartItems(currentOrder, session);

      result = {
        payment: publicPayment(currentPayment),
        order: currentOrder,
      };
    });

    if (shouldNotifyPayment) {
      try {
        await notifyPaymentCaptured(result.order);
      } catch (error) {
        console.error("Payment captured notification dispatch failed:", error.message);
      }
    }
    return result;
  } finally {
    await session.endSession();
  }
};

// RAZORPAY WEBHOOK
export const handleRazorpayWebhook = async ({
  rawBody,
  signature,
  eventId,
}) => {
  if (!Buffer.isBuffer(rawBody)) {
    throw new ApiError(400, "Webhook raw request body is missing");
  }

  if (!verifyWebhookSignature(rawBody, signature)) {
    throw new ApiError(400, "Invalid webhook signature");
  }

  let event;

  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    throw new ApiError(400, "Invalid webhook JSON");
  }

  const eventName = event.event;

  // Process payment events only. order.paid is an order entity event,
  // not a payment entity event, so it is intentionally not handled here.
  if (!["payment.captured", "payment.failed"].includes(eventName)) {
    return {
      received: true,
      processed: false,
      reason: "Unsupported webhook event",
    };
  }

  const entity = event.payload?.payment?.entity;

  if (!entity?.order_id || !entity?.id) {
    return {
      received: true,
      processed: false,
      reason: "Payment entity is incomplete",
    };
  }

  const dedupeId = eventId || event.id;

  if (!dedupeId) {
    throw new ApiError(400, "Webhook event ID is missing");
  }

  const session = await mongoose.startSession();
  let result;
  let shouldNotifyPayment = false;
  let notificationOrderId = null;

  try {
    await session.withTransaction(async () => {
      shouldNotifyPayment = false;
      notificationOrderId = null;
      const payment = await Payment.findOne({
        razorpayOrderId: entity.order_id,
        method: "razorpay",
      })
        .select("+razorpayOrderId +razorpayPaymentId")
        .session(session);

      if (!payment) {
        result = {
          received: true,
          processed: false,
          reason: "Payment record not found",
        };
        return;
      }

      if (payment.webhookEventIds.includes(dedupeId)) {
        result = {
          received: true,
          processed: true,
          duplicate: true,
        };
        return;
      }

      const order = await Order.findById(payment.order).session(session);

      if (!order) {
        result = {
          received: true,
          processed: false,
          reason: "Order not found",
        };
        return;
      }

      // Validate the amount and currency supplied by the signed webhook.
      if (
        entity.amount !== Math.round(payment.amount * 100) ||
        String(entity.currency).toUpperCase() !==
          String(payment.currency).toUpperCase()
      ) {
        throw new ApiError(400, "Webhook payment amount or currency mismatch");
      }

      if (eventName === "payment.captured") {
        shouldNotifyPayment = payment.status !== "paid" && order.paymentStatus !== "paid";
        if (shouldNotifyPayment) notificationOrderId = order._id;
        payment.status = "paid";
        payment.razorpayPaymentId = entity.id;
        payment.paidAt = new Date();
        payment.failureReason = null;

        order.paymentStatus = "paid";

        // Never revive a cancelled order just because a late payment arrived.
        if (
          order.orderStatus !== "cancelled" &&
          order.orderStatus !== "returned"
        ) {
          order.orderStatus = "confirmed";
          if (order.coupon) {
            await redeemCouponForOrder(order._id, session);
          }
          await clearOrderedCartItems(order, session);
        }
      }

      if (eventName === "payment.failed" && payment.status !== "paid") {
        payment.status = "failed";
        payment.failureReason = String(
          entity.error_description ||
            entity.error_reason ||
            "Payment failed"
        ).slice(0, 500);

        // Do not mark the whole order failed if another attempt is still pending
        // or has already been paid.
        const otherAttempts = await Payment.find({
          order: order._id,
          _id: { $ne: payment._id },
        })
          .select("status")
          .session(session);

        const hasSuccessfulAttempt = otherAttempts.some(
          (attempt) => attempt.status === "paid"
        );

        const hasPendingAttempt = otherAttempts.some((attempt) =>
          ["pending", "authorized"].includes(attempt.status)
        );

        if (hasSuccessfulAttempt) {
          order.paymentStatus = "paid";
        } else if (!hasPendingAttempt) {
          order.paymentStatus = "failed";
        }
      }

      payment.webhookEventIds.addToSet(dedupeId);

      await payment.save({ session });
      await order.save({ session });

      result = {
        received: true,
        processed: true,
        event: eventName,
      };
    });

    if (shouldNotifyPayment && notificationOrderId) {
      const orderForNotification = await Order.findById(notificationOrderId);
      if (orderForNotification) {
        try {
          await notifyPaymentCaptured(orderForNotification);
        } catch (error) {
          console.error("Webhook payment notification dispatch failed:", error.message);
        }
      }
    }
    return result;
  } finally {
    await session.endSession();
  }
};
