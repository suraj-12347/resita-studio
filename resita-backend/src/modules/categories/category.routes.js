import { Router } from "express";
import authenticate from "../../middlewares/authenticate.js";
import validate from "../../middlewares/validate.js";
import ApiError from "../../utils/ApiError.js";
import upload from "../../middlewares/upload.js";
import { ROLES } from "../../constants/roles.js";
import {
  createCategoryRequestSchema,
  updateCategoryRequestSchema,
  listCategoriesRequestSchema,
  categoryIdRequestSchema,
  updateCategoryStatusRequestSchema,
} from "./category.validation.js";
import {
  createCategoryController,
  getPublicCategoriesController,
  getAllCategoriesForAdminController,
  getCategoryByIdController,
  updateCategoryController,
  updateCategoryStatusController,
  deleteCategoryController,
} from "./category.controller.js";

const router = Router();

const requireAdmin = (req, res, next) => {
  if (req.auth?.role !== ROLES.ADMIN) {
    return next(new ApiError(403, "Admin access required"));
  }
  next();
};

/**
 * @swagger
 * tags:
 *   name: Categories
 *   description: Public category browsing and admin category management
 */

/**
 * @swagger
 * /api/v1/categories:
 *   get:
 *     summary: Get active categories
 *     tags: [Categories]
 *     parameters:
 *       - in: query
 *         name: parentCategory
 *         schema: { type: string, nullable: true }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20, maximum: 100 }
 *       - in: query
 *         name: sort
 *         schema: { type: string, enum: [name, displayOrder, createdAt], default: displayOrder }
 *       - in: query
 *         name: order
 *         schema: { type: string, enum: [asc, desc], default: asc }
 *     responses:
 *       200:
 *         description: Active categories
 */
router.get(
  "/",
  validate(listCategoriesRequestSchema),
  getPublicCategoriesController
);

/**
 * @swagger
 * /api/v1/categories/admin/all:
 *   get:
 *     summary: Get all categories including inactive (admin)
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Category list
 */
router.get(
  "/admin/all",
  authenticate,
  requireAdmin,
  validate(listCategoriesRequestSchema),
  getAllCategoriesForAdminController
);

/**
 * @swagger
 * /api/v1/categories:
 *   post:
 *     summary: Create category (admin)
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string, example: Resin Home Decor }
 *               slug: { type: string, example: resin-home-decor }
 *               description: { type: string }
 *               image: { type: string, nullable: true }
 *               parentCategory: { type: string, nullable: true }
 *               isActive: { type: boolean, default: true }
 *               displayOrder: { type: integer, default: 0 }
 *     responses:
 *       201:
 *         description: Category created
 */
router.post(
  "/",
  authenticate,
  requireAdmin,
  upload.single("image"),
  validate(createCategoryRequestSchema),
  createCategoryController
);

/**
 * @swagger
 * /api/v1/categories/{categoryId}:
 *   get:
 *     summary: Get one active category
 *     tags: [Categories]
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Category details
 *       404:
 *         description: Category not found
 */
router.get(
  "/:categoryId",
  validate(categoryIdRequestSchema),
  getCategoryByIdController
);

/**
 * @swagger
 * /api/v1/categories/{categoryId}:
 *   patch:
 *     summary: Update category (admin)
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               slug: { type: string }
 *               description: { type: string }
 *               image: { type: string, nullable: true }
 *               parentCategory: { type: string, nullable: true }
 *               isActive: { type: boolean }
 *               displayOrder: { type: integer }
 *     responses:
 *       200:
 *         description: Category updated
 */
router.patch(
  "/:categoryId",
  authenticate,
  requireAdmin,
  upload.single("image"),
  validate(updateCategoryRequestSchema),
  updateCategoryController
);

/**
 * @swagger
 * /api/v1/categories/{categoryId}/status:
 *   patch:
 *     summary: Activate or deactivate category (admin)
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [isActive]
 *             properties:
 *               isActive: { type: boolean }
 *     responses:
 *       200:
 *         description: Status updated
 */
router.patch(
  "/:categoryId/status",
  authenticate,
  requireAdmin,
  validate(updateCategoryStatusRequestSchema),
  updateCategoryStatusController
);

/**
 * @swagger
 * /api/v1/categories/{categoryId}:
 *   delete:
 *     summary: Soft-delete category (admin)
 *     tags: [Categories]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: categoryId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Category deactivated
 */
router.delete(
  "/:categoryId",
  authenticate,
  requireAdmin,
  validate(categoryIdRequestSchema),
  deleteCategoryController
);

export default router;
