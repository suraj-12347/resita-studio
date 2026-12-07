import express from "express";
import authenticate from "../../middlewares/authenticate.js";
import validate from "../../middlewares/validate.js";
import {
  addWishlistItemSchema,
  wishlistProductParamsSchema,
  emptyWishlistSchema,
} from "./wishlist.validation.js";
import {
  getWishlist,
  addWishlistItem,
  removeWishlistItem,
  clearWishlist,
} from "./wishlist.controller.js";

const router = express.Router();

router.use(authenticate);

/**
 * @openapi
 * /api/v1/wishlist:
 *   get:
 *     summary: Get the authenticated user's wishlist
 *     tags: [Wishlist]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Wishlist fetched successfully
 */
router.get("/", getWishlist);

/**
 * @openapi
 * /api/v1/wishlist/items:
 *   post:
 *     summary: Add a product to wishlist
 *     tags: [Wishlist]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId]
 *             properties:
 *               productId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Product added to wishlist
 *       404:
 *         description: Product unavailable
 */
router.post("/items", validate(addWishlistItemSchema), addWishlistItem);

/**
 * @openapi
 * /api/v1/wishlist/items/{productId}:
 *   delete:
 *     summary: Remove a product from wishlist
 *     tags: [Wishlist]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product removed from wishlist
 */
router.delete(
  "/items/:productId",
  validate(wishlistProductParamsSchema),
  removeWishlistItem
);

/**
 * @openapi
 * /api/v1/wishlist:
 *   delete:
 *     summary: Clear the authenticated user's wishlist
 *     tags: [Wishlist]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Wishlist cleared
 */
router.delete("/", validate(emptyWishlistSchema), clearWishlist);

export default router;
