import express from "express";
import { z } from "zod";

import authenticate from "../../middlewares/authenticate.js";
import validate from "../../middlewares/validate.js";

import {
  updateProfileSchema,
  marketingPreferencesSchema,
} from "./user.validation.js";

import {
  getProfileController,
  updateProfileController,
  updateMarketingPreferencesController,
  deleteAccountController,
} from "./user.controller.js";

const router = express.Router();

const updateProfileRequestSchema = z.object({
  body: updateProfileSchema,
});

const marketingPreferencesRequestSchema = z.object({
  body: marketingPreferencesSchema,
});

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Authenticated user profile and account management
 */

/**
 * @swagger
 * /api/v1/users/profile:
 *   get:
 *     summary: Get current user's profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: User profile fetched successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: User not found
 */
router.get("/profile", authenticate, getProfileController);

/**
 * @swagger
 * /api/v1/users/profile:
 *   patch:
 *     summary: Update current user's profile
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 80
 *               avatar:
 *                 type: string
 *                 nullable: true
 *                 maxLength: 500
 *     responses:
 *       200:
 *         description: User profile updated successfully
 *       400:
 *         description: Request validation failed
 *       401:
 *         description: Authentication required
 */
router.patch(
  "/profile",
  authenticate,
  validate(updateProfileRequestSchema),
  updateProfileController
);

/**
 * @swagger
 * /api/v1/users/marketing-preferences:
 *   patch:
 *     summary: Update marketing consent
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - marketingConsent
 *             properties:
 *               marketingConsent:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Marketing preferences updated successfully
 *       401:
 *         description: Authentication required
 */
router.patch(
  "/marketing-preferences",
  authenticate,
  validate(marketingPreferencesRequestSchema),
  updateMarketingPreferencesController
);

/**
 * @swagger
 * /api/v1/users/account:
 *   delete:
 *     summary: Soft-delete current user's account
 *     description: Marks the account as deleted; it does not physically erase the user document.
 *     tags: [Users]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Account deleted successfully
 *       401:
 *         description: Authentication required
 *       404:
 *         description: User not found
 */
router.delete("/account", authenticate, deleteAccountController);

export default router;
