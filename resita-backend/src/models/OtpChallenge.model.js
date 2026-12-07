
import mongoose from "mongoose";

const otpChallengeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    target: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    channel: {
      type: String,
      enum: ["email", "sms"],
      required: true,
    },

    purpose: {
      type: String,
      enum: ["login", "verify_email", "verify_phone"],
      required: true,
    },

    otpHash: {
      type: String,
      required: true,
      select: false,
    },

    attempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    maxAttempts: {
      type: Number,
      default: 5,
      min: 1,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    consumedAt: {
      type: Date,
      default: null,
    },

    lastSentAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Automatically remove expired challenges.
otpChallengeSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

// Find the latest challenge for a destination and purpose.
otpChallengeSchema.index({
  target: 1,
  channel: 1,
  purpose: 1,
  createdAt: -1,
});

const OtpChallenge = mongoose.model(
  "OtpChallenge",
  otpChallengeSchema
);

export default OtpChallenge;
