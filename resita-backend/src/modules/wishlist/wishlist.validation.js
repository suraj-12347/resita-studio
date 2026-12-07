import { z } from "zod";

const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

export const addWishlistItemSchema = z.object({
  body: z.object({
    productId: objectIdSchema,
  }).strict(),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});

export const wishlistProductParamsSchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object({}).passthrough(),
  params: z.object({
    productId: objectIdSchema,
  }).passthrough(),
});

export const emptyWishlistSchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});
