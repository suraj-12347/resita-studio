
import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

import mongoose from "mongoose";

import connectDB from "../src/config/db.js";
import {
  requestOtp,
  verifyOtp,
} from "../src/modules/otp/otp.service.js";

import User from "../src/models/User.model.js";
import Session from "../src/models/Session.model.js";
import OtpChallenge from "../src/models/OtpChallenge.model.js";

// Unique email for every test.
const testEmail = `otp-test-${randomUUID()}@example.com`;

const attemptsTestEmail =
  `otp-attempts-${randomUUID()}@example.com`;

const expiryTestEmail =
  `otp-expiry-${randomUUID()}@example.com`;

const cooldownTestEmail =
  `otp-cooldown-${randomUUID()}@example.com`;

let createdUserId = null;

// Capture OTP from development email provider.
const requestTestOtp = async (target) => {
  const originalLog = console.log;
  const originalInfo = console.info;

  let capturedOutput = "";

  const captureOutput = (...args) => {
    capturedOutput += args.join(" ") + "\n";
  };

  console.log = (...args) => {
    captureOutput(...args);
    originalLog(...args);
  };

  console.info = (...args) => {
    captureOutput(...args);
    originalInfo(...args);
  };

  try {
    const result = await requestOtp({
      target,
      channel: "email",
      purpose: "login",
    });

    const otpMatch = capturedOutput.match(
      /verification OTP is (\d{6})/
    );

    assert.ok(otpMatch, "Development OTP should be captured");

    return {
      challengeId: result.challengeId,
      otp: otpMatch[1],
    };
  } finally {
    console.log = originalLog;
    console.info = originalInfo;
  }
};

before(async () => {
  await connectDB();
});

after(async () => {
  try {
    if (createdUserId) {
      await Session.deleteMany({ user: createdUserId });
      await User.deleteOne({ _id: createdUserId });
    }

    await OtpChallenge.deleteMany({
      target: {
        $in: [
          testEmail,
          attemptsTestEmail,
          expiryTestEmail,
          cooldownTestEmail,
        ],
      },
    });
  } finally {
    await mongoose.disconnect();
  }
});

// TEST 1: Successful OTP registration and session creation.
test("OTP registration and session integration", async () => {
  const { challengeId, otp } = await requestTestOtp(testEmail);

  assert.ok(challengeId);

  console.log("PASS: OTP requested successfully");

  const result = await verifyOtp({
    challengeId,
    otp,
    name: "OTP Test Customer",
  });

  assert.ok(result.user);
  assert.ok(result.accessToken);
  assert.ok(result.refreshToken);

  createdUserId = result.user.id;

  console.log("PASS: OTP verified");
  console.log("PASS: Customer registered");
  console.log("PASS: Access and refresh tokens generated");

  const savedUser = await User.findById(createdUserId);

  assert.ok(savedUser);
  assert.equal(savedUser.email, testEmail);
  assert.equal(savedUser.role, "customer");
  assert.equal(savedUser.isEmailVerified, true);

  console.log("PASS: User saved and email verified");

  const session = await Session.findOne({
    user: createdUserId,
    revokedAt: null,
  });

  assert.ok(session);

  console.log("PASS: Session created");

  await assert.rejects(
    () =>
      verifyOtp({
        challengeId,
        otp,
        name: "OTP Test Customer",
      })
  );

  console.log("PASS: Reused OTP rejected");
});

// TEST 2: Wrong OTP and maximum attempt limit.
test("OTP rejects after maximum 5 incorrect attempts", async () => {
  const { challengeId } = await requestTestOtp(
    attemptsTestEmail
  );

  assert.ok(challengeId);

  const wrongOtp = "000000";

  for (let attempt = 1; attempt <= 5; attempt++) {
    await assert.rejects(
      () =>
        verifyOtp({
          challengeId,
          otp: wrongOtp,
          name: "OTP Test Customer",
        }),
      /Invalid OTP/
    );

    console.log(`PASS: Incorrect attempt ${attempt} rejected`);
  }

  const challenge = await OtpChallenge.findById(challengeId);

  assert.ok(challenge);
  assert.equal(challenge.attempts, 5);

  console.log("PASS: Database recorded all 5 attempts");

  await assert.rejects(
    () =>
      verifyOtp({
        challengeId,
        otp: "123456",
        name: "OTP Test Customer",
      }),
    /maximum attempts exceeded/
  );

  const finalChallenge = await OtpChallenge.findById(challengeId);

  assert.equal(finalChallenge.attempts, 5);

  console.log("PASS: Sixth attempt blocked");
  console.log("PASS: Maximum OTP attempts enforced");
});

// TEST 3: Expired OTP rejection.

// TEST 3: Expired OTP rejection.
test("Expired OTP must be rejected", async () => {
  const { challengeId, otp } = await requestTestOtp(
    expiryTestEmail
  );

  assert.ok(challengeId);

  // Simulate expiry without waiting 5 minutes.
  await OtpChallenge.updateOne(
    { _id: challengeId },
    {
      $set: {
        expiresAt: new Date(Date.now() - 1000),
      },
    }
  );

  await assert.rejects(
    () =>
      verifyOtp({
        challengeId,
        otp,
        name: "OTP Test Customer",
      }),
    (error) => error.statusCode === 400
  );

  // Expired challenge should remain in DB until TTL cleanup.
  const challenge = await OtpChallenge.findById(challengeId);

  assert.ok(challenge);
  assert.ok(challenge.expiresAt < new Date());
  assert.equal(challenge.attempts, 0);
  assert.equal(challenge.consumedAt, null);

  console.log("PASS: Expired OTP rejected");
  console.log("PASS: Expired challenge was not consumed");
  console.log("PASS: Expired challenge was not counted as an attempt");
});


// TEST 4: Resend cooldown.
test("OTP resend must respect 60-second cooldown", async () => {
  const { challengeId } = await requestTestOtp(
    cooldownTestEmail
  );

  assert.ok(challengeId);

  await assert.rejects(
    () =>
      requestOtp({
        target: cooldownTestEmail,
        channel: "email",
        purpose: "login",
      }),
    (error) => {
      return (
        error.statusCode === 429 &&
        /Please wait/.test(error.message)
      );
    }
  );

  console.log("PASS: OTP resend blocked during cooldown");

  const challenges = await OtpChallenge.find({
    target: cooldownTestEmail,
    purpose: "login",
  });

  assert.equal(challenges.length, 1);

  console.log("PASS: No duplicate OTP challenge created");
});
