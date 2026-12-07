import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID");

export const adminListSchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).optional(),
    status: z.enum(["active", "blocked", "deleted"]).optional(),
  }).strict(),
  params: z.object({}).passthrough(),
});

export const adminUserIdSchema = z.object({
  body: z.object({ status: z.enum(["active", "blocked", "deleted"]) }).strict(),
  query: z.object({}).passthrough(),
  params: z.object({ userId: objectId }),
});

export const salesQuerySchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object({
    days: z.coerce.number().int().min(1).max(365).default(30),
  }).strict(),
  params: z.object({}).passthrough(),
});
