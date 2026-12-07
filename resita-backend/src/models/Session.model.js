
import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // Store only the hash of the refresh token, never the raw token.
    refreshTokenHash: {
      type: String,
      required: true,
      select: false,
    },

    userAgent: {
      type: String,
      default: null,
      maxlength: 500,
    },

    ipAddress: {
      type: String,
      default: null,
    },

    lastUsedAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    revokedAt: {
      type: Date,
      default: null,
    },

    revokeReason: {
      type: String,
      enum: ["logout", "password_reset", "admin_action", "security", "other"],
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Automatically delete expired sessions.
sessionSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

// Find active sessions for a user.
sessionSchema.index({ user: 1, revokedAt: 1 });

const Session = mongoose.model("Session", sessionSchema);

export default Session;
