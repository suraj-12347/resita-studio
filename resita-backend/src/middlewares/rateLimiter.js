
import rateLimit from "express-rate-limit";

const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  limit = 300,
  message = "Too many requests. Please try again later.",
} = {}) => {
  return rateLimit({
    windowMs,
    limit,

    standardHeaders: "draft-8",
    legacyHeaders: false,

    handler: (req, res) => {
      res.status(429).json({
        success: false,
        message,
        errors: [],
      });
    },
  });
};

// General API protection
const rateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 300,
});

// Strict protection for authentication / OTP
const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: "Too many authentication attempts. Please try again later.",
});

export {
  createRateLimiter,
  authRateLimiter,
};

export default rateLimiter;
