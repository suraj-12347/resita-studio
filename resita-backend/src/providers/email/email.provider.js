
import nodemailer from "nodemailer";
import { emailConfig } from "../../config/email.js";

let transporter = null;

const getTransporter = () => {
  if (!emailConfig.isConfigured) {
    throw new Error("SMTP configuration is incomplete");
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: emailConfig.host,
      port: emailConfig.port,
      secure: emailConfig.secure,

      auth: {
        user: emailConfig.user,
        pass: emailConfig.pass,
      },
    });
  }

  return transporter;
};

export const sendEmail = async ({
  to,
  subject,
  text,
  html,
}) => {
  if (!to || !subject || (!text && !html)) {
    throw new Error(
      "Recipient, subject and email content are required"
    );
  }

  // Development fallback: print email content in terminal.
  if (!emailConfig.isConfigured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "SMTP is not configured for production"
      );
    }

    console.info("\n========== DEVELOPMENT EMAIL ==========");
    console.info("To:", to);
    console.info("Subject:", subject);
    console.info("Content:", text || html);
    console.info("========================================\n");

    return {
      accepted: [to],
      messageId: "development-email",
      preview: true,
    };
  }

  const mailer = getTransporter();

  const result = await mailer.sendMail({
    from: emailConfig.from,
    to,
    subject,
    text,
    html,
  });

  return {
    accepted: result.accepted,
    messageId: result.messageId,
    preview: false,
  };
};

export const verifyEmailConnection = async () => {
  if (!emailConfig.isConfigured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("SMTP is not configured");
    }

    return {
      connected: false,
      mode: "development-console",
    };
  }

  await getTransporter().verify();

  return {
    connected: true,
    mode: "smtp",
  };
};
