import Session from "../models/Session.model.js";

export const cleanupExpiredSessions = async () => {
  const now = new Date();
  const revokedBefore = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const result = await Session.deleteMany({
    $or: [
      { expiresAt: { $lte: now } },
      { revokedAt: { $lte: revokedBefore } },
    ],
  });
  return result.deletedCount || 0;
};
