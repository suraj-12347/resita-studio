import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID");

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+[1-9]\d{7,14}$/, "Phone must include country code, e.g. +919876543210");

const pincodeSchema = z
  .string()
  .trim()
  .regex(/^[1-9][0-9]{5}$/, "Enter a valid 6-digit Indian PIN code");

const addressFields = {
  recipientName: z.string().trim().min(2).max(80),
  phone: phoneSchema,
  addressLine1: z.string().trim().min(5).max(150),
  addressLine2: z.string().trim().max(150).optional().nullable(),
  landmark: z.string().trim().max(100).optional().nullable(),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().min(2).max(80),
  pincode: pincodeSchema,
  country: z.string().trim().min(2).max(80).default("India"),
  type: z.enum(["home", "work", "other"]).default("home"),
  isDefault: z.boolean().optional(),
};

export const createAddressSchema = z.object({
  body: z.object(addressFields).strict(),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});

export const updateAddressSchema = z.object({
  body: z.object({
    recipientName: addressFields.recipientName.optional(),
    phone: addressFields.phone.optional(),
    addressLine1: addressFields.addressLine1.optional(),
    addressLine2: addressFields.addressLine2,
    landmark: addressFields.landmark,
    city: addressFields.city.optional(),
    state: addressFields.state.optional(),
    pincode: addressFields.pincode.optional(),
    country: addressFields.country.optional(),
    type: addressFields.type.optional(),
    isDefault: z.boolean().optional(),
  }).strict().refine((value) => Object.keys(value).length > 0, {
    message: "At least one field is required",
  }),
  query: z.object({}).passthrough(),
  params: z.object({ addressId: objectIdSchema }),
});

export const addressIdSchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object({}).passthrough(),
  params: z.object({ addressId: objectIdSchema }),
});

export const emptyAddressRequestSchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});
