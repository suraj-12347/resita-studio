const provider = (process.env.SMS_PROVIDER || "console").trim().toLowerCase();

export const smsConfig = Object.freeze({
  provider,
  apiUrl: process.env.MSG91_FLOW_API_URL?.trim() || "https://control.msg91.com/api/v5/flow",
  authKey: process.env.MSG91_AUTH_KEY?.trim() || "",
  otpTemplateId: process.env.MSG91_OTP_FLOW_TEMPLATE_ID?.trim() || "",
  get isConfigured() {
    if (this.provider === "console") return process.env.NODE_ENV !== "production";
    if (this.provider === "msg91") return Boolean(this.authKey && this.apiUrl && this.otpTemplateId);
    return false;
  },
});
