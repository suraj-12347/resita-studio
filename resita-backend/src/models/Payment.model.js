
import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      // unique removed: multiple payment attempts are allowed
    },

    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    method: {
      type: String,
      enum: ["cod", "razorpay"],
      required: true,
    },

    gateway: {
      type: String,
      enum: ["none", "razorpay"],
      default: "none",
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    currency: {
      type: String,
      default: "INR",
      uppercase: true,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "authorized",
        "paid",
        "failed",
        "refunded",
        "partially_refunded",
      ],
      default: "pending",
    },

    razorpayOrderId: {
      type: String,
      default: undefined,
      trim: true,
      select: false,
    },

    razorpayPaymentId: {
      type: String,
      default: undefined,
      trim: true,
      select: false,
    },

    razorpaySignature: {
      type: String,
      default: undefined,
      select: false,
    },

    failureReason: {
      type: String,
      default: null,
      maxlength: 500,
    },

    paidAt: {
      type: Date,
      default: null,
    },

    refundedAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    refundedAt: {
      type: Date,
      default: null,
    },

    webhookEventIds: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Razorpay order ID must be unique when present
paymentSchema.index(
  { razorpayOrderId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      razorpayOrderId: { $type: "string" },
    },
  }
);

// Razorpay payment ID must be unique when present
paymentSchema.index(
  { razorpayPaymentId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      razorpayPaymentId: { $type: "string" },
    },
  }
);

// Multiple payment attempts per order are allowed
paymentSchema.index({ order: 1, createdAt: -1 });

// User payment history
paymentSchema.index({ user: 1, createdAt: -1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
