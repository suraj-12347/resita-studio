
import { z } from "zod";

// ==========================================
// COMMON SCHEMAS
// ==========================================

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ObjectId");

const emptySchema = z.object({}).passthrough();

const nullableNumber = (min = 0) =>
  z.preprocess(
    (value) => {
      if (value === "" || value === undefined) return undefined;
      if (value === null) return null;
      return value;
    },
    z.coerce.number().min(min).nullable().optional()
  );

const booleanSchema = z.preprocess((value) => {
  if (typeof value === "boolean") return value;

  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();

    if (normalized === "true") return true;
    if (normalized === "false") return false;
  }

  return value;
}, z.boolean());

// ==========================================
// IMAGE SCHEMA
// ==========================================

const imageUrlSchema = z.string().trim().refine(
  (value) => {
    if (value.startsWith("/uploads/")) return true;

    try {
      const url = new URL(value);
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  },
  "Image must be a valid HTTP URL or local uploads path"
);

const imageSchema = z.object({
  url: imageUrlSchema,

  alt: z.string().trim().max(250).optional().default(""),

  isPrimary: booleanSchema.optional().default(false),

  displayOrder: z.coerce.number().int().min(0).optional().default(0),
});

// ==========================================
// VARIANT SCHEMA
// ==========================================

const variantSchema = z.object({
  name: z.string().trim().min(1).max(100),

  sku: z.string().trim().optional(),

  attributes: z
    .record(z.string(), z.string())
    .optional()
    .default({}),

  price: z.coerce.number().min(0),

  compareAtPrice: nullableNumber(),

  stock: z.coerce.number().int().min(0).optional().default(0),

  isActive: booleanSchema.optional().default(true),
});

// ==========================================
// CUSTOMIZATION SCHEMA
// ==========================================

const customizationSchema = z.object({
  name: z.string().trim().min(1).max(100),

  type: z.enum(["text", "image", "select"]),

  required: booleanSchema.optional().default(false),

  options: z
    .array(z.string().trim().min(1))
    .optional()
    .default([]),

  maxLength: z.coerce
    .number()
    .int()
    .min(1)
    .max(1000)
    .nullable()
    .optional(),
});

// ==========================================
// PRODUCT BASE SCHEMA
// ==========================================

const productBaseSchema = z.object({
  name: z.string().trim().min(2).max(150),

  slug: z
    .string()
    .trim()
    .min(2)
    .max(180)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Invalid slug format"),

  sku: z.string().trim().min(2).max(100),

  description: z.string().trim().min(10),

  shortDescription: z.string().trim().max(300).optional().default(""),

  category: objectIdSchema,

  subcategory: objectIdSchema.nullable().optional(),

  images: z
    .array(imageSchema)
    .max(5, "Maximum 5 product images are allowed")
    .optional()
    .default([]),

  price: z.coerce.number().min(0),

  compareAtPrice: nullableNumber(),

  costPrice: nullableNumber(),

  stock: z.coerce.number().int().min(0).optional().default(0),

  lowStockThreshold: z.coerce.number().int().min(0).optional().default(5),

  hasVariants: booleanSchema.optional().default(false),

  variants: z.array(variantSchema).optional().default([]),

  customizationOptions: z
    .array(customizationSchema)
    .optional()
    .default([]),

  tags: z.array(z.string().trim().min(1)).optional().default([]),

  materials: z.array(z.string().trim().min(1)).optional().default([]),

  weightInGrams: nullableNumber(),

  isCustomizable: booleanSchema.optional().default(false),

  isFeatured: booleanSchema.optional().default(false),

  isActive: booleanSchema.optional().default(true),

  isPublished: booleanSchema.optional().default(false),
});

// ==========================================
// PRODUCT BUSINESS RULES
// ==========================================

const validateProductRules = (data, ctx) => {
  if (
    data.compareAtPrice !== null &&
    data.compareAtPrice !== undefined &&
    data.compareAtPrice < data.price
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["compareAtPrice"],
      message: "compareAtPrice must be greater than or equal to price",
    });
  }

  if (data.hasVariants) {
    if (!data.variants || data.variants.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["variants"],
        message: "At least one variant is required",
      });
    }

    if (
      data.variants &&
      !data.variants.some((variant) => variant.isActive)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["variants"],
        message: "At least one active variant is required",
      });
    }
  }

  if (
    data.isCustomizable &&
    data.customizationOptions.length === 0
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["customizationOptions"],
      message: "Customization options are required for customizable products",
    });
  }

  data.customizationOptions.forEach((option, index) => {
    if (option.type === "select" && option.options.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["customizationOptions", index, "options"],
        message: "Select customization must contain at least one option",
      });
    }
  });

  const primaryImages = data.images.filter(
    (image) => image.isPrimary
  );

  if (primaryImages.length > 1) {
    ctx.addIssue({
      code: "custom",
      path: ["images"],
      message: "Only one primary image is allowed",
    });
  }
};

// ==========================================
// CREATE PRODUCT SCHEMA
// ==========================================

export const createProductSchema = productBaseSchema.superRefine(
  validateProductRules
);

// ==========================================
// UPDATE PRODUCT SCHEMA
// ==========================================

export const updateProductSchema = productBaseSchema
  .partial()
  .superRefine((data, ctx) => {
    if (
      data.compareAtPrice !== null &&
      data.compareAtPrice !== undefined &&
      data.price !== undefined &&
      data.compareAtPrice < data.price
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["compareAtPrice"],
        message: "compareAtPrice must be greater than or equal to price",
      });
    }

    if (
      data.hasVariants === true &&
      (!data.variants || data.variants.length === 0)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["variants"],
        message: "At least one variant is required",
      });
    }

    if (
      data.hasVariants === true &&
      data.variants &&
      !data.variants.some((variant) => variant.isActive)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["variants"],
        message: "At least one active variant is required",
      });
    }

    if (
      data.isCustomizable === true &&
      (!data.customizationOptions ||
        data.customizationOptions.length === 0)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["customizationOptions"],
        message: "Customization options are required for customizable products",
      });
    }

    data.customizationOptions?.forEach((option, index) => {
      if (option.type === "select" && option.options.length === 0) {
        ctx.addIssue({
          code: "custom",
          path: ["customizationOptions", index, "options"],
          message: "Select customization must contain at least one option",
        });
      }
    });
  });

// ==========================================
// PARAMS SCHEMAS
// ==========================================

export const productIdSchema = z.object({
  productId: objectIdSchema,
});

export const productSlugSchema = z.object({
  slug: z.string().trim().min(1),
});

// ==========================================
// STATUS SCHEMAS
// ==========================================

export const productStatusSchema = z.object({
  isActive: booleanSchema,
});

export const productFeaturedSchema = z.object({
  isFeatured: booleanSchema,
});

export const productPublishedSchema = z.object({
  isPublished: booleanSchema,
});

// ==========================================
// QUERY SCHEMA
// ==========================================

export const productQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(12),

  search: z.string().trim().optional(),

  category: objectIdSchema.optional(),

  subcategory: objectIdSchema.optional(),

  isFeatured: booleanSchema.optional(),

  isActive: booleanSchema.optional(),

  isPublished: booleanSchema.optional(),

  sortBy: z
    .enum(["createdAt", "updatedAt", "name", "price", "stock"])
    .default("createdAt"),

  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

// ==========================================
// REQUEST-LEVEL SCHEMAS
// Compatible with validate.js
// ==========================================

export const createProductRequestSchema = z.object({
  body: createProductSchema,
  query: emptySchema,
  params: emptySchema,
});

export const updateProductRequestSchema = z.object({
  body: updateProductSchema,
  query: emptySchema,
  params: productIdSchema,
});

export const productIdRequestSchema = z.object({
  body: emptySchema,
  query: emptySchema,
  params: productIdSchema,
});

export const productSlugRequestSchema = z.object({
  body: emptySchema,
  query: emptySchema,
  params: productSlugSchema,
});

export const productStatusRequestSchema = z.object({
  body: productStatusSchema,
  query: emptySchema,
  params: productIdSchema,
});

export const productFeaturedRequestSchema = z.object({
  body: productFeaturedSchema,
  query: emptySchema,
  params: productIdSchema,
});

export const productPublishedRequestSchema = z.object({
  body: productPublishedSchema,
  query: emptySchema,
  params: productIdSchema,
});

export const productQueryRequestSchema = z.object({
  body: emptySchema,
  query: productQuerySchema,
  params: emptySchema,
});
