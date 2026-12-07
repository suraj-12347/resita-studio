
const parseBoolean = (value, fallback = false) => {
  if (value === undefined || value === "") return fallback;
  return value.toLowerCase() === "true";
};

const smtpPort = Number(process.env.SMTP_PORT || 587);

if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
  throw new Error("Invalid SMTP_PORT configuration");
}

export const emailConfig = Object.freeze({
  host: process.env.SMTP_HOST?.trim() || "",
  port: smtpPort,
  secure: parseBoolean(
    process.env.SMTP_SECURE,
    smtpPort === 465
  ),
  user: process.env.SMTP_USER?.trim() || "",
  pass: process.env.SMTP_PASS || "",
  from: process.env.EMAIL_FROM?.trim() || "",

  get isConfigured() {
    return Boolean(
      this.host &&
      this.user &&
      this.pass &&
      this.from
    );
  },
});
