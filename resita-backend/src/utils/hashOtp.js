
import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

import { env } from "../config/env.js";

const hashOtp = (otp, challengeId) => {
  if (!/^\d{4,10}$/.test(String(otp))) {
    throw new Error("Invalid OTP format");
  }

  if (!challengeId) {
    throw new Error("Challenge ID is required");
  }

  return createHmac("sha256", env.OTP_HASH_SECRET)
    .update(`resita-otp:${challengeId}:${otp}`)
    .digest("hex");
};

export const verifyOtpHash = (otp, challengeId, storedHash) => {
  if (!storedHash || typeof storedHash !== "string") {
    return false;
  }

  const calculatedHash = hashOtp(otp, challengeId);

  const storedBuffer = Buffer.from(storedHash, "hex");
  const calculatedBuffer = Buffer.from(calculatedHash, "hex");

  if (storedBuffer.length !== calculatedBuffer.length) {
    return false;
  }

  return timingSafeEqual(storedBuffer, calculatedBuffer);
};

export default hashOtp;
