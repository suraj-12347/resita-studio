import { z } from "zod";
import { REFRESH_TOKEN_REGEX } from "./auth.constants.js";

export const refreshTokenSchema = z.object({
  refreshToken: z
    .string()
    .regex(REFRESH_TOKEN_REGEX, "Invalid refresh token"),
});