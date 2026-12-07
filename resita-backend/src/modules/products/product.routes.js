
import { Router } from "express";

import {
  createProductController,
  getPublicProductsController,
  getPublicProductBySlugController,
  getAdminProductsController,
  getAdminProductByIdController,
  updateProductController,
  updateProductStatusController,
  updateProductFeaturedController,
  updateProductPublishedController,
  deleteProductController,
  getPublicProductByIdController,
} from "./product.controller.js";

import {
  createProductRequestSchema,
  updateProductRequestSchema,
  productIdRequestSchema,
  productSlugRequestSchema,
  productStatusRequestSchema,
  productFeaturedRequestSchema,
  productPublishedRequestSchema,
  productQueryRequestSchema,
} from "./product.validation.js";

import {
  productUpload,
  mapProductImages,
  cleanupFailedUploads,
  validateUploadedImages,
} from "../../middlewares/upload.js";

import authenticate from "../../middlewares/authenticate.js";
import validate from "../../middlewares/validate.js";
import ApiError from "../../utils/ApiError.js";

const router = Router();

// ==========================================
// ADMIN AUTHORIZATION
// ==========================================

const requireAdmin = (req, res, next) => {
  if (req.auth?.role !== "admin") {
    return next(new ApiError(403, "Admin access required"));
  }

  next();
};

// ==========================================
// SWAGGER TAG
// ==========================================

/**
 * @swagger
 * tags:
 *   name: Products
 *   description: Product management APIs
 */

// ==========================================
// PUBLIC ROUTES
// ==========================================

/**
 * @swagger
 * /api/v1/products:
 *   get:
 *     summary: Get published products
 *     tags: [Products]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 12
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: subcategory
 *         schema:
 *           type: string
 *       - in: query
 *         name: isFeatured
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, updatedAt, name, price, stock]
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Products fetched successfully
 */
router.get(
  "/",
  validate(productQueryRequestSchema),
  getPublicProductsController
);

/**
 * @swagger
 * /api/v1/products/slug/{slug}:
 *   get:
 *     summary: Get a published product by slug
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product fetched successfully
 *       404:
 *         description: Product not found
 */
router.get(
  "/slug/:slug",
  validate(productSlugRequestSchema),
  getPublicProductBySlugController
);

/**
 * @swagger
 * /api/v1/products/id/{productId}:
 *   get:
 *     summary: Get a published product by MongoDB ID
 *     tags: [Products]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product fetched successfully
 *       404:
 *         description: Product not found
 */
router.get(
  "/id/:productId",
  validate(productIdRequestSchema),
  getPublicProductByIdController
);

// ==========================================
// ADMIN ROUTES
// ==========================================

// Authentication and authorization for all routes below.
router.use(authenticate, requireAdmin);

/**
 * @swagger
 * /api/v1/products/admin/all:
 *   get:
 *     summary: Get products for admin
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 12
 *     responses:
 *       200:
 *         description: Admin products fetched successfully
 */
router.get(
  "/admin/all",
  validate(productQueryRequestSchema),
  getAdminProductsController
);

/**
 * @swagger
 * /api/v1/products:
 *   post:
 *     summary: Create a product
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - slug
 *               - sku
 *               - description
 *               - category
 *               - price
 *             properties:
 *               name:
 *                 type: string
 *               slug:
 *                 type: string
 *               sku:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               price:
 *                 type: number
 *               stock:
 *                 type: integer
 *               images:
 *                 type: array
 *                 maxItems: 5
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       201:
 *         description: Product created successfully
 */
router.post(
  "/",
  cleanupFailedUploads,
  productUpload.array("images", 5),
  validateUploadedImages,
  mapProductImages,
  validate(createProductRequestSchema),
  createProductController
);

/**
 * @swagger
 * /api/v1/products/{productId}:
 *   get:
 *     summary: Get product details for admin
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product fetched successfully
 *       404:
 *         description: Product not found
 */
router.get(
  "/:productId",
  validate(productIdRequestSchema),
  getAdminProductByIdController
);

/**
 * @swagger
 * /api/v1/products/{productId}:
 *   patch:
 *     summary: Update product
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               price:
 *                 type: number
 *               stock:
 *                 type: integer
 *               images:
 *                 type: array
 *                 maxItems: 5
 *                 items:
 *                   type: string
 *                   format: binary
 *     responses:
 *       200:
 *         description: Product updated successfully
 */
router.patch(
  "/:productId",
  cleanupFailedUploads,
  productUpload.array("images", 5),
  validateUploadedImages,
  mapProductImages,
  validate(updateProductRequestSchema),
  updateProductController
);
/**
 * @swagger
 * /api/v1/products/{productId}/status:
 *   patch:
 *     summary: Update product active status
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product status updated successfully
 */
router.patch(
  "/:productId/status",
  validate(productStatusRequestSchema),
  updateProductStatusController
);

/**
 * @swagger
 * /api/v1/products/{productId}/featured:
 *   patch:
 *     summary: Update product featured status
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Featured status updated successfully
 */
router.patch(
  "/:productId/featured",
  validate(productFeaturedRequestSchema),
  updateProductFeaturedController
);

/**
 * @swagger
 * /api/v1/products/{productId}/published:
 *   patch:
 *     summary: Publish or unpublish product
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Publish status updated successfully
 */
router.patch(
  "/:productId/published",
  validate(productPublishedRequestSchema),
  updateProductPublishedController
);

/**
 * @swagger
 * /api/v1/products/{productId}:
 *   delete:
 *     summary: Soft delete product
 *     tags: [Products]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Product deleted successfully
 */
router.delete(
  "/:productId",
  validate(productIdRequestSchema),
  deleteProductController
);

export default router;
