import mongoose from "mongoose";
import { env } from "../src/config/env.js";

import User from "../src/models/User.model.js";
import OtpChallenge from "../src/models/OtpChallenge.model.js";
import Session from "../src/models/Session.model.js";
import Product from "../src/models/Product.model.js";
import Category from "../src/models/Category.model.js";
import Cart from "../src/models/Cart.model.js";
import Wishlist from "../src/models/Wishlist.model.js";
import Address from "../src/models/Address.model.js";
import Order from "../src/models/Order.model.js";
import Payment from "../src/models/Payment.model.js";
import Coupon from "../src/models/Coupon.model.js";
import CouponRedemption from "../src/models/CouponRedemption.model.js";
import Review from "../src/models/Review.model.js";
import InventoryMovement from "../src/models/InventoryMovement.model.js";

const models = [
  User, OtpChallenge, Session, Product, Category, Cart, Wishlist,
  Address, Order, Payment, Coupon, CouponRedemption, Review, InventoryMovement,
];

const run = async () => {
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  console.info("Connected to:", mongoose.connection.name);

  // Backfill newly introduced product review summary fields without overwriting
  // existing ratings or review counts.
  const ratingBackfill = await Product.updateMany(
    { averageRating: { $exists: false } },
    { $set: { averageRating: 0, reviewCount: 0 } }
  );

  for (const model of models) {
    await model.createIndexes();
    console.info(`Indexes ensured: ${model.modelName}`);
  }

  console.info("Migration complete.", {
    productRatingFieldsBackfilled: ratingBackfill.modifiedCount || 0,
  });
};

run()
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
