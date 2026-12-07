import { Router } from "express";
import authenticate from "../../middlewares/authenticate.js";
import authorize from "../../middlewares/authorize.js";
import validate from "../../middlewares/validate.js";
import { emailNotificationSchema } from "./notification.validation.js";
import { sendTestEmailController } from "./notification.controller.js";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: Admin-only email diagnostic endpoint
 */

router.use(authenticate, authorize("admin"));

/**
 * @swagger
 * /api/v1/notifications/email/test:
 *   post:
 *     summary: Send a test email (admin only)
 *     tags: [Notifications]
 *     security: [{ BearerAuth: [] }]
 *     responses:
 *       200: { description: Email send result }
 */
router.post("/email/test", validate(emailNotificationSchema), sendTestEmailController);

export default router;
