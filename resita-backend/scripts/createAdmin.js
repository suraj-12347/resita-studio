import connectDB from "../src/config/db.js";
import User from "../src/models/User.model.js";

const run = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const phone = process.env.ADMIN_PHONE?.trim();
  const name = process.env.ADMIN_NAME?.trim() || "Resita Administrator";

  if (!email && !phone) {
    throw new Error("Set ADMIN_EMAIL or ADMIN_PHONE before running this script.");
  }
  if (email && phone) {
    throw new Error("Set only one identifier (ADMIN_EMAIL or ADMIN_PHONE) to avoid ambiguous account matching.");
  }

  await connectDB();
  const identity = email ? { email } : { phone };
  const update = {
    $set: {
      name,
      role: "admin",
      status: "active",
      ...(email ? { email, isEmailVerified: true } : { phone, isPhoneVerified: true }),
    },
  };

  const admin = await User.findOneAndUpdate(identity, update, {
    new: true,
    upsert: true,
    runValidators: true,
    setDefaultsOnInsert: true,
  }).select("name email phone role status");

  console.info("Admin account is ready:", admin);
};

run()
  .catch((error) => {
    console.error("Admin creation failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = await import("mongoose");
    await mongoose.default.disconnect().catch(() => {});
  });
