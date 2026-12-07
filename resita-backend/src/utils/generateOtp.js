
import { randomInt } from "node:crypto";

const generateOtp = (length = 6) => {
  if (!Number.isInteger(length) || length < 4 || length > 10) {
    throw new Error("OTP length must be between 4 and 10");
  }

  const otp = randomInt(0, 10 ** length);

  return String(otp).padStart(length, "0");
};

export default generateOtp;
