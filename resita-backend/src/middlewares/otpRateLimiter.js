
import { createRateLimiter } from "./rateLimiter.js";

export const requestOtpRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  message: "Too many OTP requests. Please try again later.",
});

export const verifyOtpRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: "Too many OTP verification attempts. Please try again later.",
});
