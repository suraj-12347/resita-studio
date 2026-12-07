
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

import { env } from "../config/env.js";
import { USER_ROLES } from "../constants/roles.js";
import ApiError from "../utils/ApiError.js";

import Session from "../models/Session.model.js";
import User from "../models/User.model.js";

const authenticate = async (req, res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      throw new ApiError(401, "Authentication token is required");
    }

    const token = authorization.slice(7).trim();

    if (!token) {
      throw new ApiError(401, "Authentication token is required");
    }

    const decoded = jwt.verify(
      token,
      env.JWT_ACCESS_SECRET,
      { algorithms: ["HS256"] }
    );

    if (
      !decoded.sub ||
      !decoded.sid ||
      !mongoose.isValidObjectId(decoded.sub) ||
      !mongoose.isValidObjectId(decoded.sid) ||
      !USER_ROLES.includes(decoded.role)
    ) {
      throw new ApiError(401, "Invalid authentication token");
    }

    const session = await Session.findOne({
      _id: decoded.sid,
      user: decoded.sub,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    }).select("_id user");

    if (!session) {
      throw new ApiError(401, "Session is invalid or expired");
    }

    const user = await User.findById(decoded.sub)
      .select("_id role status");

    if (!user || user.status !== "active") {
      throw new ApiError(401, "User account is unavailable");
    }

    if (user.role !== decoded.role) {
      throw new ApiError(401, "Invalid authentication token");
    }

    req.auth = {
      userId: String(user._id),
      role: user.role,
      sessionId: String(session._id),
    };

    next();
  } catch (error) {
    if (
      error instanceof ApiError
    ) {
      return next(error);
    }

    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError" ||
      error.name === "NotBeforeError"
    ) {
      return next(
        new ApiError(401, "Invalid or expired authentication token")
      );
    }

    next(error);
  }
};

export default authenticate;
