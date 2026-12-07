import { z } from "zod";

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const customizationInputSchema = z.object({
  optionId: objectIdSchema,
  value: z.string().trim().min(1, "Customization value is required").max(1000),
}).strict();

export const addCartItemSchema = z.object({
  body: z.object({
    productId: objectIdSchema,
    variantId: objectIdSchema.optional(),
    quantity: z.number().int().min(1).max(99).default(1),
    customizations: z.array(customizationInputSchema).max(20).default([]),
  }).strict(),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});

export const updateCartItemSchema = z.object({
  body: z.object({
    quantity: z.number().int().min(1).max(99),
  }).strict(),
  query: z.object({}).passthrough(),
  params: z.object({
    itemId: objectIdSchema,
  }).passthrough(),
});

export const cartItemParamsSchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object({}).passthrough(),
  params: z.object({
    itemId: objectIdSchema,
  }).passthrough(),
});

export const emptyCartSchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});
