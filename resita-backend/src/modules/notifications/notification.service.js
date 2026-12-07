import User from "../../models/User.model.js";
import { sendEmail } from "../../providers/email/email.provider.js";

const money = (value) => `₹${Number(value || 0).toFixed(2)}`;
const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);

const getRecipient = async (userId) =>
  User.findById(userId).select("name email").lean();

const sendEmailSafely = async ({ user, email, label }) => {
  if (!user?.email) return { sent: false, reason: "Customer email address is unavailable" };
  try {
    await sendEmail({ to: user.email, ...email });
    return { sent: true, channel: "email" };
  } catch (error) {
    console.error(`${label} email notification failed:`, error.message);
    return { sent: false, channel: "email", error: error.message };
  }
};

export const sendTransactionalEmail = async ({ to, subject, text, html }) =>
  sendEmail({ to, subject, text, html });

export const notifyOrderPlaced = async (order) => {
  try {
    const user = await getRecipient(order.user);
    if (!user) return { sent: false, reason: "User not found" };
    return sendEmailSafely({
      user,
      label: "Order placed",
      email: {
        subject: `Resita Studio - Order ${order.orderNumber} placed`,
        text: `Hi ${user.name}, your order ${order.orderNumber} has been placed. Total: ${money(order.totalAmount)}. Payment method: ${order.paymentMethod}.`,
        html: `<p>Hi ${escapeHtml(user.name)},</p><p>Your order <strong>${escapeHtml(order.orderNumber)}</strong> has been placed.</p><p>Total: <strong>${money(order.totalAmount)}</strong></p><p>Payment method: ${escapeHtml(order.paymentMethod)}</p>`,
      },
    });
  } catch (error) {
    console.error("Order placed notification dispatch failed:", error.message);
    return { sent: false, error: error.message };
  }
};

export const notifyPaymentCaptured = async (order) => {
  try {
    const user = await getRecipient(order.user);
    if (!user) return { sent: false, reason: "User not found" };
    return sendEmailSafely({
      user,
      label: "Payment captured",
      email: {
        subject: `Resita Studio - Payment received for ${order.orderNumber}`,
        text: `Hi ${user.name}, payment of ${money(order.totalAmount)} for order ${order.orderNumber} has been received.`,
        html: `<p>Hi ${escapeHtml(user.name)},</p><p>We received your payment of <strong>${money(order.totalAmount)}</strong> for order <strong>${escapeHtml(order.orderNumber)}</strong>.</p>`,
      },
    });
  } catch (error) {
    console.error("Payment notification dispatch failed:", error.message);
    return { sent: false, error: error.message };
  }
};

export const notifyOrderStatusChanged = async (order, status) => {
  if (!["shipped", "delivered"].includes(status)) {
    return { sent: false, reason: "No notification configured for this status" };
  }

  try {
    const user = await getRecipient(order.user);
    if (!user) return { sent: false, reason: "User not found" };

    if (status === "shipped") {
      const provider = order.shippingProvider || "our delivery partner";
      const tracking = order.trackingNumber || "not available yet";
      return sendEmailSafely({
        user,
        label: "Order shipped",
        email: {
          subject: `Resita Studio - Order ${order.orderNumber} shipped`,
          text: `Hi ${user.name}, order ${order.orderNumber} has been shipped via ${provider}. Tracking: ${tracking}.`,
          html: `<p>Hi ${escapeHtml(user.name)},</p><p>Your order <strong>${escapeHtml(order.orderNumber)}</strong> has been shipped via ${escapeHtml(provider)}.</p><p>Tracking number: <strong>${escapeHtml(tracking)}</strong></p>`,
        },
      });
    }

    return sendEmailSafely({
      user,
      label: "Order delivered",
      email: {
        subject: `Resita Studio - Order ${order.orderNumber} delivered`,
        text: `Hi ${user.name}, order ${order.orderNumber} has been marked as delivered. We hope you love it!`,
        html: `<p>Hi ${escapeHtml(user.name)},</p><p>Your order <strong>${escapeHtml(order.orderNumber)}</strong> has been marked as delivered. We hope you love it!</p>`,
      },
    });
  } catch (error) {
    console.error(`Order ${status} notification dispatch failed:`, error.message);
    return { sent: false, error: error.message };
  }
};
