
import express from "express";
import { z } from "zod";

import authenticate from "../../middlewares/authenticate.js";
import validate from "../../middlewares/validate.js";

import {
  requestOtpRateLimiter,
  verifyOtpRateLimiter,
} from "../../middlewares/otpRateLimiter.js";

import {
  requestOtpSchema,
  verifyOtpSchema,
} from "./otp.validation.js";

import {
  requestOtpController,
  verifyOtpController,
} from "./otp.controller.js";

const router = express.Router();

// validate middleware expects body, query and params.
const requestOtpRouteSchema = z.object({
  body: requestOtpSchema,
});

const verifyOtpRouteSchema = z.object({
  body: verifyOtpSchema,
});

// Require authentication only for contact verification.
const authenticateForOtpRequest = (req, res, next) => {
  if (req.validated.body.purpose === "login") {
    return next();
  }

  return authenticate(req, res, next);
};

// Allow public login OTP verification.
// If a Bearer token is supplied, validate it.
const optionalAuthenticate = (req, res, next) => {
  if (!req.headers.authorization) {
    return next();
  }

  return authenticate(req, res, next);
};

/**
 * @openapi
 * /api/v1/otp/request:
 *   post:
 *     summary: Request an OTP
 *     description: >
 *       Requests an email or SMS OTP. Login OTP requests are public.
 *       Email and phone verification requests require authentication.
 *     tags:
 *       - OTP
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - target
 *               - channel
 *               - purpose
 *             properties:
 *               target:
 *                 type: string
 *                 example: customer@example.com
 *               channel:
 *                 type: string
 *                 enum: [email, sms]
 *                 example: email
 *               purpose:
 *                 type: string
 *                 enum: [login, verify_email, verify_phone]
 *                 example: login
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Authentication required for contact verification
 *       409:
 *         description: Contact is already verified
 *       429:
 *         description: OTP request limit or cooldown exceeded
 *       502:
 *         description: OTP delivery failed
 */
router.post(
  "/request",
  requestOtpRateLimiter,
  validate(requestOtpRouteSchema),
  authenticateForOtpRequest,
  requestOtpController
);

/**
 * @openapi
 * /api/v1/otp/verify:
 *   post:
 *     summary: Verify an OTP
 *     description: >
 *       Verifies an OTP challenge. Login verification is public.
 *       Contact verification requires a valid Bearer access token.
 *       A new customer must provide a name during registration.
 *     tags:
 *       - OTP
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - challengeId
 *               - otp
 *             properties:
 *               challengeId:
 *                 type: string
 *                 example: 673c1f1c8c8f4d5b2a123456
 *               otp:
 *                 type: string
 *                 example: "123456"
 *               name:
 *                 type: string
 *                 example: Customer Name
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *       400:
 *         description: Invalid, expired or consumed OTP
 *       401:
 *         description: Authentication required for contact verification
 *       403:
 *         description: Contact verification target mismatch
 *       429:
 *         description: OTP verification rate limit exceeded
 */
router.post(
  "/verify",
  verifyOtpRateLimiter,
  validate(verifyOtpRouteSchema),
  optionalAuthenticate,
  verifyOtpController
);

export default router;
