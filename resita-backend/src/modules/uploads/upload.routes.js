
import { Router } from "express";

import authenticate from "../../middlewares/authenticate.js";

import {
  reviewUpload,
  cleanupFailedUploads,
  validateUploadedImages,
  mapReviewImages,
} from "../../middlewares/upload.js";

import uploadReviewImagesController from "./upload.controller.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Uploads
 *   description: Authenticated image upload endpoints
 */

/**
 * @swagger
 * /api/v1/uploads/review-images:
 *   post:
 *     summary: Upload review images
 *     tags: [Uploads]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Images uploaded
 */
router.post(
  "/review-images",
  authenticate,
  cleanupFailedUploads,
  reviewUpload.array("images", 5),
  validateUploadedImages,
  mapReviewImages,
  uploadReviewImagesController
);

export default router;
