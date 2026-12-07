import express from "express";
import { z } from "zod";

import authenticate from "../../middlewares/authenticate.js";
import validate from "../../middlewares/validate.js";
import { createRateLimiter } from "../../middlewares/rateLimiter.js";

import { refreshTokenSchema } from "./auth.validation.js";

import {
  refreshController,
  logoutController,
  logoutAllController,
  meController,
} from "./auth.controller.js";

const router = express.Router();

// ==========================================
// RATE LIMITER
// ==========================================

const refreshRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many refresh requests. Please try again later.",
});

// ==========================================
// VALIDATION
// ==========================================

const refreshRequestSchema = z.object({
  body: refreshTokenSchema,
});

// ==========================================
// AUTH ROUTES
// ==========================================

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication and session management
 */

/**
 * @swagger
 * /api/v1/auth/refresh:
 *   post:
 *     summary: Refresh access token
 *     tags: [Auth]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refreshToken
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example: "64-character-or-longer-refresh-token"
 *     responses:
 *       200:
 *         description: Access token refreshed successfully
 *       400:
 *         description: Request validation failed
 *       401:
 *         description: Invalid, expired or previously used refresh token
 *       429:
 *         description: Too many refresh requests
 */
router.post(
  "/refresh",
  refreshRateLimiter,
  validate(refreshRequestSchema),
  refreshController
);

/**
 * @swagger
 * /api/v1/auth/logout:
 *   post:
 *     summary: Logout from current device
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out successfully
 *       401:
 *         description: Authentication required
 */
router.post(
  "/logout",
  authenticate,
  logoutController
);

/**
 * @swagger
 * /api/v1/auth/logout-all:
 *   post:
 *     summary: Logout from all devices
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out from all devices successfully
 *       401:
 *         description: Authentication required
 */
router.post(
  "/logout-all",
  authenticate,
  logoutAllController
);

/**
 * @swagger
 * /api/v1/auth/me:
 *   get:
 *     summary: Get authenticated user profile
 *     tags: [Auth]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Authenticated user fetched successfully
 *       401:
 *         description: Authentication required
 */
router.get(
  "/me",
  authenticate,
  meController
);

export default router;