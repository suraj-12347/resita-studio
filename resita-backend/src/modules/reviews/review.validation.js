import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID");

const paginationQuery = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50),
};

export const createReviewSchema = z.object({
  body: z.object({
    productId: objectId,
    orderId: objectId,
    rating: z.coerce.number().int().min(1).max(5),
    title: z.string().trim().max(120).optional().default(""),
    comment: z.string().trim().max(2000).optional().default(""),
    images: z.array(z.string().trim().min(1).max(500)).max(5).optional().default([]),
  }).strict(),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});

export const productReviewsSchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object({
    ...paginationQuery,
    sort: z.enum(["newest", "oldest", "highest", "lowest"]).default("newest"),
  }).strict(),
  params: z.object({ productId: objectId }),
});

export const updateReviewSchema = z.object({
  body: z.object({
    rating: z.coerce.number().int().min(1).max(5).optional(),
    title: z.string().trim().max(120).optional(),
    comment: z.string().trim().max(2000).optional(),
    images: z.array(z.string().trim().min(1).max(500)).max(5).optional(),
  }).strict().refine(
    (body) => Object.keys(body).length > 0,
    { message: "At least one review field must be provided" }
  ),
  query: z.object({}).passthrough(),
  params: z.object({ reviewId: objectId }),
});

export const deleteReviewSchema = z.object({
  body: z.object({}).strict().optional().default({}),
  query: z.object({}).passthrough(),
  params: z.object({ reviewId: objectId }),
});

export const moderateReviewSchema = z.object({
  body: z.object({
    status: z.enum(["approved", "rejected"]),
  }).strict(),
  query: z.object({}).passthrough(),
  params: z.object({ reviewId: objectId }),
});

export const myReviewsSchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object(paginationQuery).strict(),
  params: z.object({}).passthrough(),
});

export const adminReviewsSchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object({
    ...paginationQuery,
    status: z.enum(["pending", "approved", "rejected"]).optional(),
    productId: objectId.optional(),
  }).strict(),
  params: z.object({}).passthrough(),
});
