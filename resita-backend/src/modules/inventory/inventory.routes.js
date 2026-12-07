import { Router } from "express";
import authenticate from "../../middlewares/authenticate.js";
import authorize from "../../middlewares/authorize.js";
import validate from "../../middlewares/validate.js";
import asyncHandler from "../../utils/asyncHandler.js";
import { ROLES } from "../../constants/roles.js";
import {
  adjustStockSchema,
  inventoryQuerySchema,
  productInventorySchema,
} from "./inventory.validation.js";
import {
  adjustInventoryController,
  inventoryMovementsController,
  inventoryOverviewController,
  productInventoryController,
} from "./inventory.controller.js";

const router = Router();
router.use(authenticate, authorize(ROLES.ADMIN));

/**
 * @openapi
 * tags:
 *   - name: Inventory
 *     description: Admin inventory overview, stock adjustments and movement history
 */

/**
 * @openapi
 * /api/v1/inventory:
 *   get:
 *     summary: Get inventory overview (admin)
 *     tags: [Inventory]
 *     security: [{ BearerAuth: [] }]
 */
router.get("/", asyncHandler(inventoryOverviewController));

/**
 * @openapi
 * /api/v1/inventory/movements:
 *   get:
 *     summary: List stock movements (admin)
 *     tags: [Inventory]
 *     security: [{ BearerAuth: [] }]
 */
router.get("/movements", validate(inventoryQuerySchema), asyncHandler(inventoryMovementsController));

/**
 * @openapi
 * /api/v1/inventory/products/{productId}:
 *   get:
 *     summary: Get stock for a product and its variants (admin)
 *     tags: [Inventory]
 *     security: [{ BearerAuth: [] }]
 */
router.get("/products/:productId", validate(productInventorySchema), asyncHandler(productInventoryController));

/**
 * @openapi
 * /api/v1/inventory/adjust:
 *   post:
 *     summary: Adjust product or variant stock (admin)
 *     tags: [Inventory]
 *     security: [{ BearerAuth: [] }]
 */
router.post("/adjust", validate(adjustStockSchema), asyncHandler(adjustInventoryController));

export default router;
