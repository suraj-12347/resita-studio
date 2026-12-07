import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID");
const code = z.string().trim().min(2).max(40).transform((value) => value.toUpperCase());

export const validateCouponSchema = z.object({
  body: z.object({ code }).strict(),
  query: z.object({}).strict(),
  params: z.object({}).strict(),
});

const couponFields = {
  code,
  description: z.string().trim().max(300).optional().default(""),
  discountType: z.enum(["percentage", "fixed"]),
  discountValue: z.number().positive(),
  maxDiscount: z.number().nonnegative().nullable().optional().default(null),
  minOrderAmount: z.number().nonnegative().optional().default(0),
  applicableCategories: z.array(objectId).max(100).optional().default([]),
  applicableProducts: z.array(objectId).max(100).optional().default([]),
  usageLimit: z.number().int().positive().nullable().optional().default(null),
  perUserLimit: z.number().int().positive().max(100).optional().default(1),
  startsAt: z.coerce.date(),
  expiresAt: z.coerce.date(),
  isActive: z.boolean().optional().default(true),
};

export const createCouponSchema = z.object({
  body: z.object(couponFields).strict().superRefine((value, ctx) => {
    if (value.expiresAt <= value.startsAt) {
      ctx.addIssue({ code: "custom", path: ["expiresAt"], message: "Expiry must be after start date" });
    }
    if (value.discountType === "percentage" && value.discountValue > 100) {
      ctx.addIssue({ code: "custom", path: ["discountValue"], message: "Percentage discount cannot exceed 100" });
    }
  }),
  query: z.object({}).strict(),
  params: z.object({}).strict(),
});

export const updateCouponSchema = z.object({
  body: z.object({
    description: z.string().trim().max(300).optional(),
    discountType: z.enum(["percentage", "fixed"]).optional(),
    discountValue: z.number().positive().optional(),
    maxDiscount: z.number().nonnegative().nullable().optional(),
    minOrderAmount: z.number().nonnegative().optional(),
    applicableCategories: z.array(objectId).max(100).optional(),
    applicableProducts: z.array(objectId).max(100).optional(),
    usageLimit: z.number().int().positive().nullable().optional(),
    perUserLimit: z.number().int().positive().max(100).optional(),
    startsAt: z.coerce.date().optional(),
    expiresAt: z.coerce.date().optional(),
  }).strict().refine((value) => Object.keys(value).length > 0, "At least one field is required"),
  query: z.object({}).strict(),
  params: z.object({ couponId: objectId }),
});

export const couponIdSchema = z.object({
  body: z.object({}).strict(),
  query: z.object({}).strict(),
  params: z.object({ couponId: objectId }),
});

export const listCouponsSchema = z.object({
  body: z.object({}).strict(),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(80).optional(),
    isActive: z.enum(["true", "false"]).optional(),
  }).strict(),
  params: z.object({}).strict(),
});

export const couponStatusSchema = z.object({
  body: z.object({ isActive: z.boolean() }).strict(),
  query: z.object({}).strict(),
  params: z.object({ couponId: objectId }),
});
