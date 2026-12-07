
import mongoose from "mongoose";
import { ROLES, USER_ROLES } from "../constants/roles.js";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 80,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      set: (value) => value?.trim().toLowerCase() || undefined,
      validate: {
        validator: (value) =>
          !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
        message: "Invalid email address",
      },
    },

    phone: {
      type: String,
      trim: true,
      set: (value) => value?.trim() || undefined,
      validate: {
        validator: (value) =>
          !value || /^\+[1-9]\d{7,14}$/.test(value),
        message: "Phone must use international format, e.g. +919876543210",
      },
    },

    avatar: {
      type: String,
      default: null,
      trim: true,
    },

    role: {
      type: String,
      enum: USER_ROLES,
      default: ROLES.CUSTOMER,
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "blocked", "deleted"],
      default: "active",
      required: true,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    isPhoneVerified: {
      type: Boolean,
      default: false,
    },

    marketingConsent: {
      type: Boolean,
      default: false,
    },

    marketingConsentAt: {
      type: Date,
      default: null,
    },

    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Require at least one login identifier.
userSchema.pre("validate", function () {
  if (!this.email && !this.phone) {
    this.invalidate(
      "email",
      "Email or phone number is required"
    );
  }
});

// Unique email, when provided.
userSchema.index(
  { email: 1 },
  {
    unique: true,
    partialFilterExpression: {
      email: { $type: "string" },
    },
  }
);

// Unique phone, when provided.
userSchema.index(
  { phone: 1 },
  {
    unique: true,
    partialFilterExpression: {
      phone: { $type: "string" },
    },
  }
);

userSchema.index({ role: 1, status: 1 });

const User = mongoose.model("User", userSchema);

export default User;
