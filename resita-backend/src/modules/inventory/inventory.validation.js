import { z } from "zod";

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID");

export const inventoryQuerySchema = z.object({
  body: z.object({}).strict(),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    productId: objectId.optional(),
    movementType: z.enum(["stock_in", "stock_out", "order_placed", "order_cancelled", "return", "damaged", "adjustment"]).optional(),
  }).strict(),
  params: z.object({}).strict(),
});

export const productInventorySchema = z.object({
  body: z.object({}).strict(),
  query: z.object({}).strict(),
  params: z.object({ productId: objectId }),
});

export const adjustStockSchema = z.object({
  body: z.object({
    productId: objectId,
    variantId: objectId.nullable().optional().default(null),
    action: z.enum(["stock_in", "stock_out", "set_stock"]),
    quantity: z.number().int().positive().optional(),
    newStock: z.number().int().nonnegative().optional(),
    reason: z.string().trim().min(3).max(500),
  }).strict().superRefine((value, ctx) => {
    if (value.action === "set_stock" && value.newStock == null) {
      ctx.addIssue({ code: "custom", path: ["newStock"], message: "newStock is required for set_stock" });
    }
    if (value.action !== "set_stock" && value.quantity == null) {
      ctx.addIssue({ code: "custom", path: ["quantity"], message: "quantity is required for stock_in/stock_out" });
    }
    if (value.action === "set_stock" && value.quantity != null) {
      ctx.addIssue({ code: "custom", path: ["quantity"], message: "quantity is not allowed for set_stock" });
    }
  }),
  query: z.object({}).strict(),
  params: z.object({}).strict(),
});
