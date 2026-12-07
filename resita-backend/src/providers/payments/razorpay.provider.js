
import crypto from "node:crypto";
import { env } from "../../config/env.js";
import ApiError from "../../utils/ApiError.js";

const getCredentials = () => {
  const keyId = env.RAZORPAY_KEY_ID;
  const keySecret = env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new ApiError(503, "Razorpay is not configured on the server");
  }

  return { keyId, keySecret };
};

const razorpayRequest = async (url, options = {}) => {
  const { keyId, keySecret } = getCredentials();

  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Basic ${Buffer.from(
        `${keyId}:${keySecret}`
      ).toString("base64")}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      response.status >= 500 ? 502 : 400,
      data.error?.description || "Razorpay API request failed"
    );
  }

  return data;
};

export const createRazorpayOrder = async ({
  amount,
  currency,
  receipt,
  notes = {},
}) => {
  const data = await razorpayRequest(
    "https://api.razorpay.com/v1/orders",
    {
      method: "POST",
      body: JSON.stringify({
        amount: Math.round(amount * 100),
        currency,
        receipt,
        notes,
      }),
    }
  );

  return {
    id: data.id,
    amount: data.amount,
    currency: data.currency,
    status: data.status,
  };
};

export const fetchRazorpayPayment = async (paymentId) => {
  if (
    typeof paymentId !== "string" ||
    !/^pay_[a-zA-Z0-9]+$/.test(paymentId)
  ) {
    throw new ApiError(400, "Invalid Razorpay payment ID");
  }

  const data = await razorpayRequest(
    `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
    { method: "GET" }
  );

  return {
    id: data.id,
    orderId: data.order_id,
    amount: data.amount,
    currency: data.currency,
    status: data.status,
    captured: data.captured,
  };
};

const safeCompareHex = (actual, expected) => {
  if (
    typeof actual !== "string" ||
    typeof expected !== "string" ||
    !/^[a-f0-9]{64}$/i.test(actual) ||
    !/^[a-f0-9]{64}$/i.test(expected)
  ) {
    return false;
  }

  return crypto.timingSafeEqual(
    Buffer.from(actual, "hex"),
    Buffer.from(expected, "hex")
  );
};

export const verifyCheckoutSignature = ({
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) => {
  const { keySecret } = getCredentials();

  if (
    typeof razorpayOrderId !== "string" ||
    typeof razorpayPaymentId !== "string"
  ) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", keySecret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest("hex");

  return safeCompareHex(razorpaySignature, expected);
};

export const verifyWebhookSignature = (rawBody, signature) => {
  if (!env.RAZORPAY_WEBHOOK_SECRET) {
    throw new ApiError(503, "Razorpay webhook is not configured");
  }

  if (!Buffer.isBuffer(rawBody)) return false;

  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  return safeCompareHex(signature, expected);
};

export const getRazorpayKeyId = () => {
  getCredentials();
  return env.RAZORPAY_KEY_ID;
};
