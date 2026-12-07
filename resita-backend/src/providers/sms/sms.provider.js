import { smsConfig } from "../../config/sms.js";

const normalizeMobile = (value) => {
  const raw = String(value || "").trim();
  const digits = raw.replace(/\D/g, "");

  if (raw.startsWith("+") && /^[1-9]\d{7,14}$/.test(digits)) return digits;
  if (/^[6-9]\d{9}$/.test(digits)) return `91${digits}`;
  if (/^91[6-9]\d{9}$/.test(digits)) return digits;

  throw new Error("Provide a valid mobile number in international format");
};

const parseResponse = async (response) => {
  const raw = await response.text();
  let data;
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch {
    data = { message: raw };
  }

  if (!response.ok || data?.type === "error") {
    const message = data?.message || data?.error || `MSG91 request failed (${response.status})`;
    throw new Error(String(message).slice(0, 300));
  }
  return data;
};

// This provider is called by the OTP module only. Transactional notifications are email-only.
export const sendSms = async ({ to, message, templateId, variables = {} }) => {
  if (!to) throw new Error("Phone number is required");

  if (smsConfig.provider === "console") {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Console SMS provider cannot be used in production");
    }
    if (!message) throw new Error("Message is required for console SMS");
    console.info("\n========== DEVELOPMENT OTP SMS ===========");
    console.info("To:", to);
    console.info("Message:", message);
    console.info("==========================================\n");
    return { success: true, provider: "console", preview: true };
  }

  if (smsConfig.provider !== "msg91") {
    throw new Error(`Unsupported SMS provider: ${smsConfig.provider}`);
  }
  if (!smsConfig.isConfigured) {
    throw new Error("MSG91 OTP is not configured. Set MSG91_AUTH_KEY and MSG91_OTP_FLOW_TEMPLATE_ID.");
  }

  const selectedTemplateId = templateId || smsConfig.otpTemplateId;
  if (selectedTemplateId !== smsConfig.otpTemplateId) {
    throw new Error("Only the configured OTP template is permitted for SMS delivery");
  }

  const recipients = {
    mobiles: normalizeMobile(to),
    ...Object.fromEntries(Object.entries(variables).map(([key, value]) => [key, String(value ?? "")])),
  };

  const response = await fetch(smsConfig.apiUrl, {
    method: "POST",
    headers: {
      accept: "application/json",
      authkey: smsConfig.authKey,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      template_id: selectedTemplateId,
      recipients: [recipients],
      realTimeResponse: "1",
    }),
    signal: AbortSignal.timeout(15000),
  });

  const data = await parseResponse(response);
  return {
    success: true,
    provider: "msg91",
    requestId: data.message || data.request_id || null,
  };
};
