
import { z } from "zod";

const phoneRegex = /^\+[1-9]\d{7,14}$/;

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const requestOtpSchema = z
  .object({
    target: z.string().trim().min(1, "Email or phone is required"),

    channel: z.enum(["email", "sms"], {
      error: "Channel must be email or sms",
    }),

    purpose: z.enum(
      ["login", "verify_email", "verify_phone"],
      {
        error: "Invalid OTP purpose",
      }
    ),
  })
  .superRefine((data, ctx) => {
    if (data.channel === "email") {
      if (!emailRegex.test(data.target)) {
        ctx.addIssue({
          code: "custom",
          path: ["target"],
          message: "Invalid email address",
        });
      }

      if (data.purpose === "verify_phone") {
        ctx.addIssue({
          code: "custom",
          path: ["purpose"],
          message: "Phone verification requires SMS",
        });
      }
    }

    if (data.channel === "sms") {
      if (!phoneRegex.test(data.target)) {
        ctx.addIssue({
          code: "custom",
          path: ["target"],
          message: "Phone must use international format",
        });
      }

      if (data.purpose === "verify_email") {
        ctx.addIssue({
          code: "custom",
          path: ["purpose"],
          message: "Email verification requires email",
        });
      }
    }
  });

export const verifyOtpSchema = z.object({
  challengeId: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid challenge ID"),

  otp: z
    .string()
    .regex(/^\d{6}$/, "OTP must contain exactly 6 digits"),

  // Required by service when registering a new customer.
  name: z
    .string()
    .trim()
    .min(2, "Name must contain at least 2 characters")
    .max(80, "Name cannot exceed 80 characters")
    .optional(),
});
