import asyncHandler from "../../utils/asyncHandler.js";

import {
  refreshUserSession,
  logoutUserSession,
  logoutAllUserSessions,
  getAuthenticatedUser,
} from "./auth.service.js";

import { AUTH_MESSAGES } from "./auth.constants.js";

// ==========================================
// REFRESH ACCESS TOKEN
// ==========================================

export const refreshController = asyncHandler(async (req, res) => {
  const result = await refreshUserSession({
    refreshToken: req.validated.body.refreshToken,
    userAgent: req.get("user-agent") || null,
    ipAddress: req.ip || null,
  });

  return res.status(200).json({
    success: true,
    message: AUTH_MESSAGES.REFRESH_SUCCESS,
    data: result,
  });
});

// ==========================================
// LOGOUT CURRENT SESSION
// ==========================================

export const logoutController = asyncHandler(async (req, res) => {
  const result = await logoutUserSession({
    userId: req.auth.userId,
    sessionId: req.auth.sessionId,
  });

  return res.status(200).json({
    success: true,
    message: AUTH_MESSAGES.LOGOUT_SUCCESS,
    data: result,
  });
});

// ==========================================
// LOGOUT ALL DEVICES
// ==========================================

export const logoutAllController = asyncHandler(async (req, res) => {
  const result = await logoutAllUserSessions({
    userId: req.auth.userId,
  });

  return res.status(200).json({
    success: true,
    message: AUTH_MESSAGES.LOGOUT_ALL_SUCCESS,
    data: result,
  });
});

// ==========================================
// GET CURRENT AUTHENTICATED USER
// ==========================================

export const meController = asyncHandler(async (req, res) => {
  const user = await getAuthenticatedUser(req.auth.userId);

  return res.status(200).json({
    success: true,
    message: AUTH_MESSAGES.USER_FETCH_SUCCESS,
    data: {
      user,
    },
  });
});