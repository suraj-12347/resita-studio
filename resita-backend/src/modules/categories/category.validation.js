
import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid category ID");

const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug must be at least 2 characters")
  .max(100, "Slug cannot exceed 100 characters")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug may contain lowercase letters, numbers and single hyphens only"
  );

const createCategorySchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    slug: slugSchema.optional(),
    description: z.string().trim().max(500).optional(),
    image: z.string().trim().max(1000).nullable().optional(),
    parentCategory: objectIdSchema.nullable().optional(),
    isActive: z.boolean().optional(),
    displayOrder: z.preprocess(
  (value) => {
    if (typeof value === "string" && value.trim() !== "") {
      return Number(value);
    }
    return value;
  },
  z.number().int().min(0).max(100000).optional()
),
  })
  .strict();

const updateCategorySchema = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    slug: slugSchema.optional(),
    description: z.string().trim().max(500).optional(),
    image: z.string().trim().max(1000).nullable().optional(),
    parentCategory: objectIdSchema.nullable().optional(),
    isActive: z.boolean().optional(),
   displayOrder: z.preprocess(
  (value) => {
    if (typeof value === "string" && value.trim() !== "") {
      return Number(value);
    }
    return value;
  },
  z.number().int().min(0).max(100000).optional()
),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one category field must be provided",
  });

const listCategoriesQuerySchema = z
  .object({
    parentCategory: objectIdSchema.nullable().optional(),
    sort: z
      .enum(["name", "displayOrder", "createdAt"])
      .default("displayOrder"),
    order: z.enum(["asc", "desc"]).default("asc"),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

const categoryIdParamsSchema = z.object({
  categoryId: objectIdSchema,
});

export const createCategoryRequestSchema = z.object({
  body: createCategorySchema,
  query: z.object({}),
  params: z.object({}),
});

export const updateCategoryRequestSchema = z.object({
  body: updateCategorySchema,
  query: z.object({}),
  params: categoryIdParamsSchema,
});

export const listCategoriesRequestSchema = z.object({
  body: z.any().optional(),
  query: listCategoriesQuerySchema,
  params: z.object({}),
});

export const categoryIdRequestSchema = z.object({
  body: z.any().optional(),
  query: z.object({}),
  params: categoryIdParamsSchema,
});

export const updateCategoryStatusRequestSchema = z.object({
  body: z.object({ isActive: z.boolean() }).strict(),
  query: z.object({}),
  params: categoryIdParamsSchema,
});
