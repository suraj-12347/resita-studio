import { z } from "zod";

export const emailNotificationSchema = z.object({
  body: z.object({
    to: z.string().email().max(254),
    subject: z.string().trim().min(3).max(160),
    text: z.string().max(10000).optional(),
    html: z.string().max(20000).optional(),
  }).refine((value) => Boolean(value.text || value.html), {
    message: "Either text or html content is required",
  }).strict(),
  query: z.object({}).passthrough(),
  params: z.object({}).passthrough(),
});
