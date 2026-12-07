import { createHash } from "node:crypto";

import Session from "../../models/Session.model.js";
import User from "../../models/User.model.js";

import { env } from "../../config/env.js";
import ApiError from "../../utils/ApiError.js";
import generateAccessToken from "../../utils/generateAccessToken.js";
import generateSessionToken from "../../utils/generateSessionToken.js";

import {
  REFRESH_TOKEN_REGEX,
  SESSION_REVOKE_REASONS,
} from "./auth.constants.js";

// ==========================================
// CREATE USER SESSION
// ==========================================

export const createUserSession = async ({
  user,
  userAgent = null,
  ipAddress = null,
}) => {
  if (!user?._id || !user?.role) {
    throw new Error("Valid user is required to create a session");
  }

  const { token: refreshToken, tokenHash } = generateSessionToken();

  const expiresAt = new Date(
    Date.now() +
      env.SESSION_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000
  );

  const session = await Session.create({
    user: user._id,
    refreshTokenHash: tokenHash,
    userAgent,
    ipAddress,
    lastUsedAt: new Date(),
    expiresAt,
  });

  const accessToken = generateAccessToken({
    userId: user._id,
    role: user.role,
    sessionId: session._id,
  });

  return {
    accessToken,
    refreshToken,
    tokenType: "Bearer",
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    refreshTokenExpiresAt: expiresAt,
    sessionId: String(session._id),
  };
};

// ==========================================
// REFRESH USER SESSION
// ==========================================

export const refreshUserSession = async ({
  refreshToken,
  userAgent = null,
  ipAddress = null,
}) => {
  if (
    typeof refreshToken !== "string" ||
    !REFRESH_TOKEN_REGEX.test(refreshToken)
  ) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const oldTokenHash = createHash("sha256")
    .update(refreshToken)
    .digest("hex");

  const now = new Date();

  const session = await Session.findOne({
    refreshTokenHash: oldTokenHash,
    revokedAt: null,
    expiresAt: { $gt: now },
  }).select("+refreshTokenHash");

  if (!session) {
    throw new ApiError(401, "Invalid or expired refresh token");
  }

  const user = await User.findById(session.user).select(
    "_id role status"
  );

  if (!user || user.status !== "active") {
    await Session.updateOne(
      { _id: session._id, revokedAt: null },
      {
        $set: {
          revokedAt: now,
          revokeReason: SESSION_REVOKE_REASONS.SECURITY,
        },
      }
    );

    throw new ApiError(401, "User account is unavailable");
  }

  const {
    token: newRefreshToken,
    tokenHash: newTokenHash,
  } = generateSessionToken();

  const newExpiresAt = new Date(
    now.getTime() +
      env.SESSION_REFRESH_EXPIRES_DAYS * 24 * 60 * 60 * 1000
  );

  // Atomic rotation: old token hash can only be replaced once.
  const updatedSession = await Session.findOneAndUpdate(
    {
      _id: session._id,
      refreshTokenHash: oldTokenHash,
      revokedAt: null,
      expiresAt: { $gt: now },
    },
    {
      $set: {
        refreshTokenHash: newTokenHash,
        lastUsedAt: now,
        expiresAt: newExpiresAt,
        userAgent: userAgent?.slice(0, 500) || session.userAgent,
        ipAddress: ipAddress || session.ipAddress,
      },
    },
    {
      returnDocument: "after",
    }
  );

  if (!updatedSession) {
    throw new ApiError(
      401,
      "Refresh token is invalid or has already been used"
    );
  }

  const accessToken = generateAccessToken({
    userId: user._id,
    role: user.role,
    sessionId: updatedSession._id,
  });

  return {
    accessToken,
    refreshToken: newRefreshToken,
    tokenType: "Bearer",
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    refreshTokenExpiresAt: updatedSession.expiresAt,
    sessionId: String(updatedSession._id),
  };
};

// ==========================================
// LOGOUT CURRENT SESSION
// ==========================================

export const logoutUserSession = async ({
  userId,
  sessionId,
}) => {
  const result = await Session.updateOne(
    {
      _id: sessionId,
      user: userId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
        revokeReason: SESSION_REVOKE_REASONS.LOGOUT,
      },
    }
  );

  return {
    loggedOut: true,
    sessionRevoked: result.modifiedCount > 0,
  };
};

// ==========================================
// LOGOUT ALL SESSIONS
// ==========================================

export const logoutAllUserSessions = async ({ userId }) => {
  const result = await Session.updateMany(
    {
      user: userId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
        revokeReason: SESSION_REVOKE_REASONS.LOGOUT,
      },
    }
  );

  return {
    loggedOut: true,
    revokedSessions: result.modifiedCount,
  };
};

// ==========================================
// GET AUTHENTICATED USER
// ==========================================

export const getAuthenticatedUser = async (userId) => {
  const user = await User.findOne({
    _id: userId,
    status: "active",
  }).select(
    "_id name email phone avatar role status isEmailVerified isPhoneVerified marketingConsent createdAt updatedAt"
  );

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return {
    id: String(user._id),
    name: user.name,
    email: user.email || null,
    phone: user.phone || null,
    avatar: user.avatar || null,
    role: user.role,
    status: user.status,
    isEmailVerified: user.isEmailVerified,
    isPhoneVerified: user.isPhoneVerified,
    marketingConsent: user.marketingConsent,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};