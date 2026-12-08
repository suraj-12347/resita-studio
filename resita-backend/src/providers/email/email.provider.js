
import nodemailer from "nodemailer";
import { emailConfig } from "../../config/email.js";

let transporter = null;

const getTransporter = () => {
  if (!emailConfig.isSmtpConfigured) {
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

const sendWithSmtp = async ({
  to,
  subject,
  text,
  html,
}) => {
  const result = await getTransporter().sendMail({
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
    provider: "smtp",
  };
};

const sendWithBrevo = async ({
  to,
  subject,
  text,
  html,
}) => {
  if (!emailConfig.isBrevoConfigured) {
    throw new Error("Brevo API configuration is incomplete");
  }

  const recipients = Array.isArray(to)
    ? to.map((recipient) =>
        typeof recipient === "string"
          ? { email: recipient }
          : recipient
      )
    : [{ email: to }];

  const payload = {
    sender: {
      name: emailConfig.brevoSenderName,
      email: emailConfig.brevoSenderEmail,
    },
    to: recipients,
    subject,
  };

  if (text) payload.textContent = text;
  if (html) payload.htmlContent = html;

  const response = await fetch(
    "https://api.brevo.com/v3/smtp/email",
    {
      method: "POST",
      headers: {
        "api-key": emailConfig.brevoApiKey,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30000),
    }
  );

  const responseText = await response.text();

  let responseData = {};

  try {
    responseData = responseText
      ? JSON.parse(responseText)
      : {};
  } catch {
    responseData = {};
  }

  if (!response.ok) {
    const error = new Error(
      responseData.message ||
      `Brevo API request failed with status ${response.status}`
    );

    error.statusCode = response.status;
    error.provider = "brevo";

    throw error;
  }

  return {
    accepted: recipients.map((recipient) => recipient.email),
    messageId: responseData.messageId || null,
    preview: false,
    provider: "brevo",
  };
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

  if (!emailConfig.isConfigured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        `${emailConfig.provider} email configuration is incomplete`
      );
    }

    console.info("\n========== DEVELOPMENT EMAIL ==========");
    console.info("To:", to);
    console.info("Subject:", subject);
    console.info("Content:", text || html);
    console.info("========================================\n");

    return {
      accepted: Array.isArray(to) ? to : [to],
      messageId: "development-email",
      preview: true,
      provider: "development-console",
    };
  }

  try {
    if (emailConfig.provider === "brevo") {
      return await sendWithBrevo({
        to,
        subject,
        text,
        html,
      });
    }

    return await sendWithSmtp({
      to,
      subject,
      text,
      html,
    });
  } catch (error) {
    console.error(
      `[email] ${emailConfig.provider} delivery failed:`,
      error.message
    );

    throw error;
  }
};

export const verifyEmailConnection = async () => {
  if (!emailConfig.isConfigured) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        `${emailConfig.provider} email configuration is incomplete`
      );
    }

    return {
      connected: false,
      mode: "development-console",
    };
  }

  if (emailConfig.provider === "brevo") {
    const response = await fetch(
      "https://api.brevo.com/v3/account",
      {
        method: "GET",
        headers: {
          "api-key": emailConfig.brevoApiKey,
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!response.ok) {
      throw new Error(
        `Brevo API verification failed with status ${response.status}`
      );
    }

    return {
      connected: true,
      mode: "brevo-api",
    };
  }

  await getTransporter().verify();

  return {
    connected: true,
    mode: "smtp",
  };
};
