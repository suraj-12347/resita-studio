import express from "express";
import authenticate from "../../middlewares/authenticate.js";
import validate from "../../middlewares/validate.js";
import {
  addCartItemSchema,
  updateCartItemSchema,
  cartItemParamsSchema,
  emptyCartSchema,
} from "./cart.validation.js";
import {
  getCart,
  addCartItem,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "./cart.controller.js";

const router = express.Router();

router.use(authenticate);

/**
 * @openapi
 * /api/v1/cart:
 *   get:
 *     summary: Get the authenticated user's cart
 *     tags: [Cart]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Cart fetched successfully
 */
router.get("/", getCart);

/**
 * @openapi
 * /api/v1/cart/items:
 *   post:
 *     summary: Add a product to cart
 *     tags: [Cart]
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
 *               variantId:
 *                 type: string
 *                 nullable: true
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 99
 *                 default: 1
 *               customizations:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required: [optionId, value]
 *                   properties:
 *                     optionId:
 *                       type: string
 *                     value:
 *                       type: string
 *     responses:
 *       200:
 *         description: Item added to cart
 *       400:
 *         description: Invalid product, variant, customization, or stock
 */
router.post("/items", validate(addCartItemSchema), addCartItem);

/**
 * @openapi
 * /api/v1/cart/items/{itemId}:
 *   patch:
 *     summary: Update cart item quantity
 *     tags: [Cart]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quantity]
 *             properties:
 *               quantity:
 *                 type: integer
 *                 minimum: 1
 *                 maximum: 99
 *     responses:
 *       200:
 *         description: Cart item updated
 */
router.patch(
  "/items/:itemId",
  validate(updateCartItemSchema),
  updateCartItem
);

/**
 * @openapi
 * /api/v1/cart/items/{itemId}:
 *   delete:
 *     summary: Remove an item from cart
 *     tags: [Cart]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item removed
 */
router.delete(
  "/items/:itemId",
  validate(cartItemParamsSchema),
  removeCartItem
);

/**
 * @openapi
 * /api/v1/cart:
 *   delete:
 *     summary: Clear the authenticated user's cart
 *     tags: [Cart]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Cart cleared
 */
router.delete("/", validate(emptyCartSchema), clearCart);

export default router;
