import express from "express";
import authenticate from "../../middlewares/authenticate.js";
import validate from "../../middlewares/validate.js";
import asyncHandler from "../../utils/asyncHandler.js";
import {
  createAddressController,
  deleteAddressController,
  getAddressByIdController,
  getAddressesController,
  setDefaultAddressController,
  updateAddressController,
} from "./address.controller.js";
import {
  addressIdSchema,
  createAddressSchema,
  updateAddressSchema,
} from "./address.validation.js";

const router = express.Router();

/**
 * @openapi
 * tags:
 *   - name: Addresses
 *     description: Customer delivery address management
 */

/**
 * @openapi
 * /api/v1/addresses:
 *   get:
 *     summary: Get all addresses of the logged-in customer
 *     tags: [Addresses]
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Addresses fetched successfully
 *       401:
 *         description: Unauthorized
 *   post:
 *     summary: Create a delivery address
 *     tags: [Addresses]
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [recipientName, phone, addressLine1, city, state, pincode]
 *             properties:
 *               recipientName: { type: string, example: "Ankita Sharma" }
 *               phone: { type: string, example: "+919876543210" }
 *               addressLine1: { type: string, example: "House 12, Main Road" }
 *               addressLine2: { type: string, example: "Near City Mall" }
 *               landmark: { type: string, example: "Opposite Park" }
 *               city: { type: string, example: "Gwalior" }
 *               state: { type: string, example: "Madhya Pradesh" }
 *               pincode: { type: string, example: "474001" }
 *               country: { type: string, example: "India" }
 *               type: { type: string, enum: [home, work, other], example: "home" }
 *               isDefault: { type: boolean, example: true }
 *     responses:
 *       201:
 *         description: Address created successfully
 *       400:
 *         description: Validation failed
 *       401:
 *         description: Unauthorized
 *
 * /api/v1/addresses/{addressId}:
 *   get:
 *     summary: Get one address
 *     tags: [Addresses]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Address fetched successfully
 *       404:
 *         description: Address not found
 *   patch:
 *     summary: Update an address
 *     tags: [Addresses]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               recipientName: { type: string }
 *               phone: { type: string }
 *               addressLine1: { type: string }
 *               addressLine2: { type: string, nullable: true }
 *               landmark: { type: string, nullable: true }
 *               city: { type: string }
 *               state: { type: string }
 *               pincode: { type: string }
 *               country: { type: string }
 *               type: { type: string, enum: [home, work, other] }
 *               isDefault: { type: boolean }
 *     responses:
 *       200:
 *         description: Address updated successfully
 *       404:
 *         description: Address not found
 *   delete:
 *     summary: Delete an address
 *     tags: [Addresses]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Address deleted successfully
 *       404:
 *         description: Address not found
 *
 * /api/v1/addresses/{addressId}/default:
 *   patch:
 *     summary: Set an address as default
 *     tags: [Addresses]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: addressId
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Default address updated successfully
 *       404:
 *         description: Address not found
 */
router.use(authenticate);

router
  .route("/")
  .get(asyncHandler(getAddressesController))
  .post(validate(createAddressSchema), asyncHandler(createAddressController));

router
  .route("/:addressId")
  .get(validate(addressIdSchema), asyncHandler(getAddressByIdController))
  .patch(validate(updateAddressSchema), asyncHandler(updateAddressController))
  .delete(validate(addressIdSchema), asyncHandler(deleteAddressController));

router.patch(
  "/:addressId/default",
  validate(addressIdSchema),
  asyncHandler(setDefaultAddressController)
);

export default router;
