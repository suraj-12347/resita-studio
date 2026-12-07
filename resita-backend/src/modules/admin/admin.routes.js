import { Router } from "express";
import authenticate from "../../middlewares/authenticate.js";
import authorize from "../../middlewares/authorize.js";
import validate from "../../middlewares/validate.js";
import { adminListSchema, adminUserIdSchema, salesQuerySchema } from "./admin.validation.js";
import * as controller from "./admin.controller.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin dashboard, sales and customer management
 */
router.use(authenticate, authorize("admin"));
/**
 * @swagger
 * /api/v1/admin/dashboard:
 *   get:
 *     summary: Get dashboard summary
 *     tags: [Admin]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: Dashboard statistics and recent orders }
 */
router.get("/dashboard", controller.dashboardController);
/**
 * @swagger
 * /api/v1/admin/sales:
 *   get:
 *     summary: Get paid sales grouped by day
 *     tags: [Admin]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: Daily revenue overview }
 */
router.get("/sales", validate(salesQuerySchema), controller.salesOverviewController);
/**
 * @swagger
 * /api/v1/admin/customers:
 *   get:
 *     summary: List customers
 *     tags: [Admin]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: Paginated customer list }
 */
router.get("/customers", validate(adminListSchema), controller.customersController);
/**
 * @swagger
 * /api/v1/admin/customers/{userId}/status:
 *   patch:
 *     summary: Block, activate or soft-delete a customer
 *     tags: [Admin]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: Customer status updated }
 */
router.patch("/customers/:userId/status", validate(adminUserIdSchema), controller.updateCustomerStatusController);
export default router;
