import Order from "../models/Order.model.js";
import { cancelMyOrder } from "../modules/orders/order.service.js";

const PAYMENT_WINDOW_MS = 30 * 60 * 1000;

export const expirePendingOrders = async () => {
  const cutoff = new Date(Date.now() - PAYMENT_WINDOW_MS);
  const candidates = await Order.find({
    paymentMethod: "razorpay",
    paymentStatus: { $in: ["pending", "failed"] },
    orderStatus: "pending_payment",
    createdAt: { $lte: cutoff },
  }).select("_id user");

  let expired = 0;
  for (const order of candidates) {
    try {
      await cancelMyOrder(order.user, order._id, "Online payment window expired");
      expired += 1;
    } catch (error) {
      // A concurrent payment/cancellation may have changed the order.
      if (error.statusCode !== 409 && error.statusCode !== 404) {
        console.error(`Pending order expiry failed for ${order._id}:`, error.message);
      }
    }
  }
  return expired;
};
