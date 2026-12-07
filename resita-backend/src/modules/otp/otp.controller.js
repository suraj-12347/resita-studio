
import asyncHandler from "../../utils/asyncHandler.js";

import {
  requestOtp,
  verifyOtp,
} from "./otp.service.js";

// POST /otp/request
export const requestOtpController = asyncHandler(
  async (req, res) => {
    const result = await requestOtp({
      ...req.validated.body,
      userId: req.auth?.userId || null,
    });

    return res.status(200).json({
      success: true,
      message: result.message,
      data: result,
    });
  }
);

// POST /otp/verify
export const verifyOtpController = asyncHandler(
  async (req, res) => {
    const result = await verifyOtp({
      ...req.validated.body,
      userId: req.auth?.userId || null,
      userAgent: req.get("user-agent") || null,
      ipAddress: req.ip || null,
    });

    return res.status(200).json({
      success: true,
      message: result.message || "OTP verified successfully",
      data: result,
    });
  }
);
