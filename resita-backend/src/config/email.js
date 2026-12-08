
import { env } from "./env.js";

export const emailConfig = Object.freeze({
  provider: env.EMAIL_PROVIDER,

  // Gmail SMTP
  host: env.SMTP_HOST,
  port: env.SMTP_PORT,
  secure: env.SMTP_SECURE,
  user: env.SMTP_USER,
  pass: env.SMTP_PASS || "",
  from: env.EMAIL_FROM,

  // Brevo API
  brevoApiKey: env.BREVO_API_KEY || "",
  brevoSenderEmail: env.BREVO_SENDER_EMAIL,
  brevoSenderName: env.BREVO_SENDER_NAME,

  get isSmtpConfigured() {
    return Boolean(
      this.host &&
      this.user &&
      this.pass &&
      this.from
    );
  },

  get isBrevoConfigured() {
    return Boolean(
      this.brevoApiKey &&
      this.brevoSenderEmail
    );
  },

  get isConfigured() {
    if (this.provider === "brevo") {
      return this.isBrevoConfigured;
    }

    return this.isSmtpConfigured;
  },
});
