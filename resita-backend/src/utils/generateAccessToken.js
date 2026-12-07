
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { USER_ROLES } from "../constants/roles.js";

const generateAccessToken = ({ userId, role, sessionId }) => {
  if (!userId) {
    throw new Error("User ID is required");
  }

  if (!sessionId) {
    throw new Error("Session ID is required");
  }

  if (!USER_ROLES.includes(role)) {
    throw new Error("Invalid user role");
  }

  return jwt.sign(
    {
      role,
      sid: String(sessionId),
    },
    env.JWT_ACCESS_SECRET,
    {
      algorithm: "HS256",
      subject: String(userId),
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
    }
  );
};

export default generateAccessToken;
