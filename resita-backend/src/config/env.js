
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const optionalSecret = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().trim().min(1).optional()
);

const envSchema = z
  .object({
    // Application
    NODE_ENV: z
      .enum(["development", "production", "test"])
      .default("development"),

    PORT: z.coerce
      .number()
      .int()
      .min(1)
      .max(65535)
      .default(5000),

    MONGODB_URI: z
      .string()
      .trim()
      .min(1, "MongoDB URI is required"),

    CLIENT_URL: z
      .string()
      .url("Invalid frontend URL")
      .default("http://localhost:5173"),

    API_PREFIX: z
      .string()
      .startsWith("/")
      .default("/api/v1"),

    // OTP & JWT
    OTP_HASH_SECRET: z
      .string()
      .min(32, "OTP hash secret must be at least 32 characters"),

    JWT_ACCESS_SECRET: z
      .string()
      .min(32, "JWT secret must be at least 32 characters"),

    JWT_ACCESS_EXPIRES_IN: z
      .string()
      .default("15m"),

    SESSION_REFRESH_EXPIRES_DAYS: z.coerce
      .number()
      .int()
      .min(1)
      .max(365)
      .default(30),

    // Email provider selection
    EMAIL_PROVIDER: z
      .enum(["smtp", "brevo"])
      .default("smtp"),

    // Gmail SMTP
    SMTP_HOST: z.string().trim().default(""),

    SMTP_PORT: z.coerce
      .number()
      .int()
      .min(1)
      .max(65535)
      .default(587),

    SMTP_SECURE: z.preprocess(
      (value) => {
        if (value === undefined || value === "") return false;
        return value === "true";
      },
      z.boolean()
    ),

    SMTP_USER: z.string().trim().default(""),
    SMTP_PASS: optionalSecret,
    EMAIL_FROM: z.string().trim().default(""),

    // Brevo HTTPS Email API
    BREVO_API_KEY: optionalSecret,

    BREVO_SENDER_EMAIL: z
      .string()
      .trim()
      .default(""),

    BREVO_SENDER_NAME: z
      .string()
      .trim()
      .default("Resita Studio"),

    // Razorpay credentials
    RAZORPAY_KEY_ID: optionalSecret,
    RAZORPAY_KEY_SECRET: optionalSecret,
    RAZORPAY_WEBHOOK_SECRET: optionalSecret,

    // SMS - Authentication OTP only
    SMS_PROVIDER: z
      .enum(["console", "msg91"])
      .default("console"),

    MSG91_AUTH_KEY: optionalSecret,

    MSG91_FLOW_API_URL: z
      .string()
      .url()
      .default("https://control.msg91.com/api/v5/flow"),

    MSG91_OTP_FLOW_TEMPLATE_ID: optionalSecret,
  })
  .superRefine((data, ctx) => {
    // Razorpay validation
    const hasKeyId = Boolean(data.RAZORPAY_KEY_ID);
    const hasKeySecret = Boolean(data.RAZORPAY_KEY_SECRET);

    if (hasKeyId !== hasKeySecret) {
      ctx.addIssue({
        code: "custom",
        path: ["RAZORPAY_KEY_SECRET"],
        message:
          "RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be configured together",
      });
    }

    // MSG91 configuration validation
    if (data.SMS_PROVIDER === "msg91") {
      for (const field of [
        "MSG91_AUTH_KEY",
        "MSG91_OTP_FLOW_TEMPLATE_ID",
      ]) {
        if (!data[field]) {
          ctx.addIssue({
            code: "custom",
            path: [field],
            message: `${field} is required when MSG91 is enabled`,
          });
        }
      }
    }

    // Production email provider validation
    if (data.NODE_ENV === "production") {
      if (data.EMAIL_PROVIDER === "smtp") {
        for (const field of [
          "SMTP_HOST",
          "SMTP_USER",
          "SMTP_PASS",
          "EMAIL_FROM",
        ]) {
          if (!data[field]) {
            ctx.addIssue({
              code: "custom",
              path: [field],
              message: `${field} is required when SMTP is the production email provider`,
            });
          }
        }
      }

      if (data.EMAIL_PROVIDER === "brevo") {
        for (const field of [
          "BREVO_API_KEY",
          "BREVO_SENDER_EMAIL",
        ]) {
          if (!data[field]) {
            ctx.addIssue({
              code: "custom",
              path: [field],
              message: `${field} is required when Brevo is the production email provider`,
            });
          }
        }

        if (
          data.BREVO_SENDER_EMAIL &&
          !z.string().email().safeParse(data.BREVO_SENDER_EMAIL).success
        ) {
          ctx.addIssue({
            code: "custom",
            path: ["BREVO_SENDER_EMAIL"],
            message: "BREVO_SENDER_EMAIL must be a valid email address",
          });
        }
      }
    }

    // Razorpay webhook validation
    if (
      data.NODE_ENV === "production" &&
      hasKeyId &&
      !data.RAZORPAY_WEBHOOK_SECRET
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["RAZORPAY_WEBHOOK_SECRET"],
        message:
          "Razorpay webhook secret is required when Razorpay is enabled in production",
      });
    }
  });

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("\nEnvironment Configuration Error:");
  console.error(result.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = Object.freeze(result.data);
