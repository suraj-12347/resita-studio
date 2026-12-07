
import OtpChallenge from "../../models/OtpChallenge.model.js";

// Create a new OTP challenge
export const createOtpChallenge = async (data) => {
  return OtpChallenge.create(data);
};

// Find an active OTP challenge by ID
export const findActiveChallenge = async (challengeId) => {
  return OtpChallenge.findOne({
    _id: challengeId,
    expiresAt: { $gt: new Date() },
    consumedAt: null,
    $expr: { $lt: ["$attempts", "$maxAttempts"] },
  }).select("+otpHash");
};

// Increment verification attempts atomically.
// Returns null if challenge is expired, consumed or exhausted.
export const incrementOtpAttempts = async (challengeId) => {
  return OtpChallenge.findOneAndUpdate(
    {
      _id: challengeId,
      expiresAt: { $gt: new Date() },
      consumedAt: null,
      $expr: { $lt: ["$attempts", "$maxAttempts"] },
    },
    {
      $inc: { attempts: 1 },
    },
    {
      returnDocument: "after",
    }
  ).select("+otpHash");
};

// Consume challenge after successful verification
export const consumeOtpChallenge = async (challengeId) => {
  return OtpChallenge.findOneAndUpdate(
    {
      _id: challengeId,
      expiresAt: { $gt: new Date() },
      consumedAt: null,
      $expr: { $lte: ["$attempts", "$maxAttempts"] },
    },
    {
      $set: { consumedAt: new Date() },
    },
    {
      returnDocument: "after",
    }
  );
};

// Find latest active challenge for destination and purpose
export const findLatestActiveChallenge = async ({
  target,
  channel,
  purpose,
}) => {
  return OtpChallenge.findOne({
    target,
    channel,
    purpose,
    expiresAt: { $gt: new Date() },
    consumedAt: null,
    $expr: { $lt: ["$attempts", "$maxAttempts"] },
  })
    .sort({ createdAt: -1 })
    .select("+otpHash");
};

// Invalidate all previous active challenges
export const invalidatePreviousChallenges = async ({
  target,
  channel,
  purpose,
}) => {
  return OtpChallenge.updateMany(
    {
      target,
      channel,
      purpose,
      consumedAt: null,
    },
    {
      $set: { consumedAt: new Date() },
    }
  );
};

// Find latest challenge for resend cooldown
export const findLatestChallengeForCooldown = async ({
  target,
  channel,
  purpose,
}) => {
  return OtpChallenge.findOne({
    target,
    channel,
    purpose,
  }).sort({ createdAt: -1 });
};
