import mongoose from "mongoose";
import Order from "../models/Order.model.js";
import CouponRedemption from "../models/CouponRedemption.model.js";
import { cancelMyOrder } from "../modules/orders/order.service.js";
import { redeemCouponForOrder, releaseCouponForOrder } from "../modules/coupons/coupon.service.js";

export const cleanupExpiredCouponReservationsJob = async ({ limit = 100 } = {}) => {
  const now = new Date();
  const reservations = await CouponRedemption.find({
    status: "reserved",
    reservedUntil: { $ne: null, $lte: now },
  })
    .select("_id order user")
    .sort({ reservedUntil: 1 })
    .limit(limit)
    .lean();

  let released = 0;
  let redeemed = 0;
  let cancelled = 0;

  for (const reservation of reservations) {
    try {
      const order = await Order.findById(reservation.order)
        .select("_id user paymentMethod paymentStatus orderStatus")
        .lean();

      // The normal cancellation flow restores stock and releases the coupon
      // atomically for an expired, unpaid Razorpay order.
      if (
        order &&
        order.paymentMethod === "razorpay" &&
        order.orderStatus === "pending_payment" &&
        ["pending", "failed"].includes(order.paymentStatus)
      ) {
        try {
          await cancelMyOrder(order.user, order._id, "Online payment and coupon reservation expired");
          cancelled += 1;
          continue;
        } catch (error) {
          if (error.statusCode !== 404 && error.statusCode !== 409) throw error;
        }
      }

      const session = await mongoose.startSession();
      let action = null;
      try {
        await session.withTransaction(async () => {
          action = null;
          const currentRedemption = await CouponRedemption.findOne({
            _id: reservation._id,
            status: "reserved",
            reservedUntil: { $lte: new Date() },
          }).session(session);
          if (!currentRedemption) return;

          const currentOrder = await Order.findById(currentRedemption.order).session(session);
          if (currentOrder?.paymentStatus === "paid") {
            const updated = await redeemCouponForOrder(currentOrder._id, session);
            if (updated) action = "redeemed";
            return;
          }

          if (!currentOrder || ["cancelled", "returned"].includes(currentOrder.orderStatus)) {
            const updated = await releaseCouponForOrder(currentRedemption.order, session);
            if (updated) action = "released";
          }
        });
        if (action === "redeemed") redeemed += 1;
        if (action === "released") released += 1;
      } finally {
        await session.endSession();
      }
    } catch (error) {
      console.error(`Expired coupon reservation cleanup failed for ${reservation._id}:`, error.message);
    }
  }

  return released + redeemed + cancelled;
};
