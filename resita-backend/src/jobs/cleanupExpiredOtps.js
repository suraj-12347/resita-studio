import OtpChallenge from "../models/OtpChallenge.model.js";

export const cleanupExpiredOtps = async () => {
  const result = await OtpChallenge.deleteMany({ expiresAt: { $lte: new Date() } });
  return result.deletedCount || 0;
};
