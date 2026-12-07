
import { randomBytes, createHash } from "node:crypto";

const generateSessionToken = () => {
  const token = randomBytes(64).toString("hex");

  const tokenHash = createHash("sha256")
    .update(token)
    .digest("hex");

  return {
    token,
    tokenHash,
  };
};

export default generateSessionToken;
