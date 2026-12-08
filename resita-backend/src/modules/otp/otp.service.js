
import mongoose from "mongoose";

import User from "../../models/User.model.js";

import ApiError from "../../utils/ApiError.js";
import generateOtp from "../../utils/generateOtp.js";
import hashOtp, { verifyOtpHash } from "../../utils/hashOtp.js";

import {
  createOtpChallenge,
  findLatestChallengeForCooldown,
  incrementOtpAttempts,
  consumeOtpChallenge,
  invalidatePreviousChallenges,
} from "./otp.repository.js";

import { sendEmail } from "../../providers/email/email.provider.js";
import { sendSms } from "../../providers/sms/sms.provider.js";
import { smsConfig } from "../../config/sms.js";

import { createUserSession } from "../auth/auth.service.js";

const OTP_EXPIRY_MINUTES = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5;

const normalizeTarget = (target, channel) => {
  const value = target.trim();

  return channel === "email"
    ? value.toLowerCase()
    : value;
};

const maskTarget = (target, channel) => {
  if (channel === "email") {
    const [name, domain] = target.split("@");
    return `${name.slice(0, 2)}***@${domain}`;
  }

  return `${target.slice(0, 3)}******${target.slice(-2)}`;
};

const getSafeUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email || null,
  phone: user.phone || null,
  role: user.role,
  isEmailVerified: user.isEmailVerified,
  isPhoneVerified: user.isPhoneVerified,
});

const deliverOtp = async ({ target, channel, otp }) => {
  const message = `Your Resita Studio verification OTP is ${otp}. It expires in ${OTP_EXPIRY_MINUTES} minutes. Do not share this code with anyone.`;

  if (channel === "email") {
    return sendEmail({
      to: target,
      subject: "Resita Studio - Verification OTP",
      text: message,
      html: `
        <div style="font-family:Arial,sans-serif">
          <h2>Resita Studio</h2>
          <p>Your verification code is:</p>
          <h1 style="letter-spacing:8px">${otp}</h1>
          <p>This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
          <p>Do not share this code with anyone.</p>
        </div>
      `,
    });
  }

  return sendSms({
    to: target,
    message,
    templateId: smsConfig.otpTemplateId,
    variables: {
      VAR1: otp,
      VAR2: String(OTP_EXPIRY_MINUTES),
    },
  });
};

// REQUEST OTP
export const requestOtp = async ({
  target,
  channel,
  purpose,
  userId = null,
}) => {
  // SMS OTP is unavailable until a provider is configured.
  // Email OTP continues to work normally.
  if (channel === "sms" && !smsConfig.isConfigured) {
    throw new ApiError(
      503,
      "SMS OTP is currently unavailable. Please use email OTP."
    );
  }

  const normalizedTarget = normalizeTarget(target, channel);

  let user = null;

  // Verify ownership for email/phone verification.
  if (purpose !== "login") {
    if (!userId || !mongoose.isValidObjectId(userId)) {
      throw new ApiError(401, "Authentication is required");
    }

    user = await User.findById(userId);

    if (!user || user.status !== "active") {
      throw new ApiError(403, "User account is unavailable");
    }

    const expectedTarget =
      channel === "email" ? user.email : user.phone;

    if (expectedTarget !== normalizedTarget) {
      throw new ApiError(
        403,
        "You can only verify your registered email or phone"
      );
    }

    if (
      (purpose === "verify_email" && user.isEmailVerified) ||
      (purpose === "verify_phone" && user.isPhoneVerified)
    ) {
      throw new ApiError(409, "This contact is already verified");
    }
  }

  // Check cooldown against the latest challenge,
  // including consumed and exhausted challenges.
  const previousChallenge = await findLatestChallengeForCooldown({
    target: normalizedTarget,
    channel,
    purpose,
  });

  if (previousChallenge) {
    const elapsedSeconds =
      (Date.now() - previousChallenge.lastSentAt.getTime()) / 1000;

    if (elapsedSeconds < OTP_RESEND_COOLDOWN_SECONDS) {
      const remainingSeconds = Math.ceil(
        OTP_RESEND_COOLDOWN_SECONDS - elapsedSeconds
      );

      throw new ApiError(
        429,
        `Please wait ${remainingSeconds} seconds before requesting another OTP`
      );
    }
  }

  // Invalidate previous challenges.
  await invalidatePreviousChallenges({
    target: normalizedTarget,
    channel,
    purpose,
  });

  const challengeId = new mongoose.Types.ObjectId();
  const otp = generateOtp(6);

  const otpHash = hashOtp(otp, challengeId);

  const expiresAt = new Date(
    Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
  );

  const challenge = await createOtpChallenge({
    _id: challengeId,
    user: user?._id || null,
    target: normalizedTarget,
    channel,
    purpose,
    otpHash,
    attempts: 0,
    maxAttempts: MAX_OTP_ATTEMPTS,
    expiresAt,
    lastSentAt: new Date(),
  });

  try {
    await deliverOtp({
      target: normalizedTarget,
      channel,
      otp,
    });
  } catch (error) {
    await consumeOtpChallenge(challenge._id);

    throw new ApiError(
      502,
      "Unable to deliver OTP. Please try again later."
    );
  }

  return {
    challengeId: String(challenge._id),
    target: maskTarget(normalizedTarget, channel),
    channel,
    expiresIn: OTP_EXPIRY_MINUTES * 60,
    message: "OTP sent successfully",
  };
};

// VERIFY OTP
export const verifyOtp = async ({
  challengeId,
  otp,
  name,
  userAgent = null,
  ipAddress = null,
  userId = null,
}) => {
  if (!mongoose.isValidObjectId(challengeId)) {
    throw new ApiError(400, "Invalid OTP challenge");
  }

  // Atomically reserve one verification attempt.
  const challenge = await incrementOtpAttempts(challengeId);

  if (!challenge) {
    throw new ApiError(
      400,
      "OTP is expired, consumed or maximum attempts exceeded"
    );
  }

  if (!verifyOtpHash(otp, challenge._id, challenge.otpHash)) {
    throw new ApiError(400, "Invalid OTP");
  }

  let user = null;

  if (challenge.purpose === "login") {
    user = await User.findOne(
      challenge.channel === "email"
        ? { email: challenge.target }
        : { phone: challenge.target }
    );

    // New customer registration requires a name.
    if (!user && !name?.trim()) {
      throw new ApiError(
        400,
        "Name is required to register a new account"
      );
    }
  } else {
    if (!userId || !mongoose.isValidObjectId(userId)) {
      throw new ApiError(401, "Authentication is required");
    }

    user = await User.findById(userId);

    if (!user || user.status !== "active") {
      throw new ApiError(403, "User account is unavailable");
    }

    if (
      challenge.channel === "email" &&
      user.email !== challenge.target
    ) {
      throw new ApiError(403, "Email verification target mismatch");
    }

    if (
      challenge.channel === "sms" &&
      user.phone !== challenge.target
    ) {
      throw new ApiError(403, "Phone verification target mismatch");
    }
  }

  // Consume challenge after successful verification.
  const consumedChallenge = await consumeOtpChallenge(challenge._id);

  if (!consumedChallenge) {
    throw new ApiError(400, "OTP challenge is no longer valid");
  }

  // Contact verification.
  if (challenge.purpose === "verify_email") {
    user.isEmailVerified = true;
    await user.save();

    return {
      verified: true,
      message: "Email verified successfully",
    };
  }

  if (challenge.purpose === "verify_phone") {
    user.isPhoneVerified = true;
    await user.save();

    return {
      verified: true,
      message: "Phone verified successfully",
    };
  }

  let isNewUser = false;

  // Automatic customer registration.
  if (!user) {
    try {
      user = await User.create({
        name: name.trim(),
        ...(challenge.channel === "email"
          ? {
              email: challenge.target,
              isEmailVerified: true,
            }
          : {
              phone: challenge.target,
              isPhoneVerified: true,
            }),
      });

      isNewUser = true;
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }

      // Another request may have registered this identifier.
      user = await User.findOne(
        challenge.channel === "email"
          ? { email: challenge.target }
          : { phone: challenge.target }
      );
    }
  }

  if (!user || user.status !== "active") {
    throw new ApiError(403, "User account is unavailable");
  }

  // Successful OTP login also verifies the contact used.
  if (challenge.channel === "email") {
    user.isEmailVerified = true;
  } else {
    user.isPhoneVerified = true;
  }

  user.lastLoginAt = new Date();

  await user.save();

  // Create access and refresh token session.
  const session = await createUserSession({
    user,
    userAgent,
    ipAddress,
  });

  return {
    verified: true,
    isNewUser,
    user: getSafeUser(user),
    ...session,
  };
};
