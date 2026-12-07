import { z } from "zod";

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid MongoDB ID");

const orderStatusSchema = z.enum([
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
  "returned",
]);

export const createOrderSchema = z.object({
  body: z.object({
    addressId: objectIdSchema,
    paymentMethod: z.enum(["cod", "razorpay"]),
    couponCode: z.string().trim().min(1).max(50).transform((value) => value.toUpperCase()).optional(),
    notes: z.string().trim().max(1000).optional().default(""),
  }).strict(),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});

export const orderIdSchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object({}).passthrough(),
  params: z.object({ orderId: objectIdSchema }),
});

export const cancelOrderSchema = z.object({
  body: z.object({
    reason: z.string().trim().min(3).max(500),
  }).strict(),
  query: z.object({}).passthrough(),
  params: z.object({ orderId: objectIdSchema }),
});

export const listOrdersSchema = z.object({
  body: z.object({}).passthrough(),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    status: z.enum([
      "pending",
      "pending_payment",
      "confirmed",
      "processing",
      "shipped",
      "out_for_delivery",
      "delivered",
      "cancelled",
      "returned",
    ]).optional(),
    paymentStatus: z.enum([
      "pending",
      "paid",
      "failed",
      "refunded",
      "partially_refunded",
    ]).optional(),
  }).strict(),
  params: z.object({}).passthrough(),
});

export const updateOrderStatusSchema = z.object({
  body: z.object({
    status: orderStatusSchema,
    trackingNumber: z.string().trim().max(100).optional().nullable(),
    shippingProvider: z.string().trim().max(100).optional().nullable(),
  }).strict(),
  query: z.object({}).passthrough(),
  params: z.object({ orderId: objectIdSchema }),
});
