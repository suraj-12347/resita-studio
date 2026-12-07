import { Router } from "express";
import authenticate from "../../middlewares/authenticate.js";
import authorize from "../../middlewares/authorize.js";
import validate from "../../middlewares/validate.js";
import {
  createReviewSchema,
  productReviewsSchema,
  updateReviewSchema,
  deleteReviewSchema,
  moderateReviewSchema,
  myReviewsSchema,
  adminReviewsSchema,
} from "./review.validation.js";
import * as controller from "./review.controller.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Reviews
 *   description: Verified-purchase product reviews and moderation
 */

/**
 * @swagger
 * /api/v1/reviews/product/{productId}:
 *   get:
 *     summary: List approved reviews for a product
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Approved reviews and rating summary }
 */
router.get(
  "/product/:productId",
  validate(productReviewsSchema),
  controller.listProductReviewsController
);

/**
 * @swagger
 * /api/v1/reviews:
 *   post:
 *     summary: Submit a review for a delivered purchase
 *     tags: [Reviews]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       201: { description: Review submitted for moderation }
 */
router.post(
  "/",
  authenticate,
  validate(createReviewSchema),
  controller.createReviewController
);

router.get(
  "/mine",
  authenticate,
  validate(myReviewsSchema),
  controller.listMyReviewsController
);

router.patch(
  "/:reviewId",
  authenticate,
  validate(updateReviewSchema),
  controller.updateMyReviewController
);

router.delete(
  "/:reviewId",
  authenticate,
  validate(deleteReviewSchema),
  controller.deleteMyReviewController
);

/**
 * @swagger
 * /api/v1/reviews/admin/all:
 *   get:
 *     summary: List reviews for moderation
 *     tags: [Reviews]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: Review moderation queue }
 */
router.get(
  "/admin/all",
  authenticate,
  authorize("admin"),
  validate(adminReviewsSchema),
  controller.listReviewsForAdminController
);

/**
 * @swagger
 * /api/v1/reviews/admin/{reviewId}/moderate:
 *   patch:
 *     summary: Approve or reject a review
 *     tags: [Reviews]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: Review moderation saved }
 */
router.patch(
  "/admin/:reviewId/moderate",
  authenticate,
  authorize("admin"),
  validate(moderateReviewSchema),
  controller.moderateReviewController
);

export default router;
