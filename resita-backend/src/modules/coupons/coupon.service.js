import Coupon from "../../models/Coupon.model.js";
import CouponRedemption from "../../models/CouponRedemption.model.js";
import Cart from "../../models/Cart.model.js";
import Product from "../../models/Product.model.js";
import ApiError from "../../utils/ApiError.js";

const activeCouponFilter = (code) => ({
  code: String(code).trim().toUpperCase(),
  isActive: true,
  startsAt: { $lte: new Date() },
  expiresAt: { $gt: new Date() },
});

const getCartPricing = async (userId, session) => {
  let query = Cart.findOne({ user: userId });
  if (session) query = query.session(session);
  const cart = await query;
  if (!cart || cart.items.length === 0) throw new ApiError(400, "Your cart is empty");

  const ids = [...new Set(cart.items.map((item) => String(item.product)))];
  let productsQuery = Product.find({
    _id: { $in: ids },
    isActive: true,
    isPublished: true,
    deletedAt: null,
  });
  if (session) productsQuery = productsQuery.session(session);
  const products = await productsQuery;
  const productMap = new Map(products.map((product) => [String(product._id), product]));

  const items = cart.items.map((item) => {
    const product = productMap.get(String(item.product));
    if (!product) throw new ApiError(409, "A product in your cart is no longer available");
    let unitPrice = product.price;
    if (product.hasVariants) {
      const variant = product.variants.id(String(item.variantId || ""));
      if (!variant || !variant.isActive) throw new ApiError(409, `A selected variant for "${product.name}" is unavailable`);
      unitPrice = variant.price;
    }
    return {
      productId: String(product._id),
      categoryId: String(product.category),
      quantity: item.quantity,
      lineTotal: unitPrice * item.quantity,
    };
  });

  return { cart, items, subtotal: items.reduce((sum, item) => sum + item.lineTotal, 0) };
};

const calculateDiscount = (coupon, items) => {
  const productIds = coupon.applicableProducts.map(String);
  const categoryIds = coupon.applicableCategories.map(String);
  const hasRestrictions = productIds.length > 0 || categoryIds.length > 0;

  const eligibleSubtotal = items.reduce((sum, item) => {
    const eligible = !hasRestrictions ||
      productIds.includes(item.productId) ||
      categoryIds.includes(item.categoryId);
    return sum + (eligible ? item.lineTotal : 0);
  }, 0);

  if (eligibleSubtotal <= 0) throw new ApiError(400, "This coupon does not apply to items in your cart");

  let discount = coupon.discountType === "percentage"
    ? eligibleSubtotal * (coupon.discountValue / 100)
    : Math.min(coupon.discountValue, eligibleSubtotal);

  if (coupon.maxDiscount != null) discount = Math.min(discount, coupon.maxDiscount);
  discount = Math.min(eligibleSubtotal, Math.round((discount + Number.EPSILON) * 100) / 100);

  return { eligibleSubtotal, discount };
};

const getCouponQuote = async (userId, code, session) => {
  const { items, subtotal } = await getCartPricing(userId, session);
  let query = Coupon.findOne(activeCouponFilter(code));
  if (session) query = query.session(session);
  let coupon = await query;
  if (!coupon) throw new ApiError(404, "Coupon is invalid, inactive, not started or expired");

  if (subtotal < coupon.minOrderAmount) {
    throw new ApiError(400, `Minimum order amount for this coupon is ₹${coupon.minOrderAmount}`);
  }
  if (coupon.usageLimit != null && coupon.usageCount >= coupon.usageLimit) {
    throw new ApiError(409, "Coupon usage limit has been reached");
  }

  let countQuery = CouponRedemption.countDocuments({
    coupon: coupon._id,
    user: userId,
    status: { $in: ["reserved", "redeemed"] },
  });
  if (session) countQuery = countQuery.session(session);
  const userUsage = await countQuery;
  if (userUsage >= coupon.perUserLimit) throw new ApiError(409, "You have already used this coupon the maximum number of times");

  const { eligibleSubtotal, discount } = calculateDiscount(coupon, items);
  return { coupon, subtotal, eligibleSubtotal, discount, totalAmount: Math.max(0, subtotal - discount) };
};

export const validateCoupon = async (userId, code) => {
  const quote = await getCouponQuote(userId, code);
  return {
    coupon: {
      id: String(quote.coupon._id),
      code: quote.coupon.code,
      description: quote.coupon.description,
      discountType: quote.coupon.discountType,
      discountValue: quote.coupon.discountValue,
      maxDiscount: quote.coupon.maxDiscount,
    },
    subtotal: quote.subtotal,
    eligibleSubtotal: quote.eligibleSubtotal,
    discount: quote.discount,
    totalAmount: quote.totalAmount,
  };
};

// Call inside the same MongoDB transaction that creates the order.
// For COD, redemption is immediately consumed. For Razorpay, it stays reserved until capture.
export const reserveCouponForOrder = async ({ userId, code, orderId, paymentMethod, session }) => {
  if (!code) return { coupon: null, couponCode: null, discount: 0 };

  const quote = await getCouponQuote(userId, code, session);
  const coupon = await Coupon.findOneAndUpdate(
    {
      _id: quote.coupon._id,
      isActive: true,
      ...(quote.coupon.usageLimit == null ? {} : { usageCount: { $lt: quote.coupon.usageLimit } }),
    },
    { $inc: { usageCount: 1 } },
    { returnDocument: "after", session }
  );
  if (!coupon) throw new ApiError(409, "Coupon usage limit has just been reached. Please retry");

  await CouponRedemption.create([{
    coupon: coupon._id,
    user: userId,
    order: orderId,
    code: coupon.code,
    discountAmount: quote.discount,
    status: paymentMethod === "cod" ? "redeemed" : "reserved",
    reservedUntil: paymentMethod === "cod" ? null : new Date(Date.now() + 30 * 60 * 1000),
    redeemedAt: paymentMethod === "cod" ? new Date() : null,
  }], { session });

  return { coupon: coupon._id, couponCode: coupon.code, discount: quote.discount };
};

export const redeemCouponForOrder = async (orderId, session) => {
  const redemption = await CouponRedemption.findOneAndUpdate(
    { order: orderId, status: "reserved" },
    { $set: { status: "redeemed", redeemedAt: new Date(), reservedUntil: null } },
    { returnDocument: "after", session }
  );
  return redemption;
};

export const releaseCouponForOrder = async (orderId, session) => {
  const redemption = await CouponRedemption.findOneAndUpdate(
    { order: orderId, status: { $in: ["reserved", "redeemed"] } },
    { $set: { status: "released", releasedAt: new Date(), reservedUntil: null } },
    { returnDocument: "after", session }
  );
  if (redemption) {
    await Coupon.updateOne(
      { _id: redemption.coupon, usageCount: { $gt: 0 } },
      { $inc: { usageCount: -1 } },
      { session }
    );
  }
  return redemption;
};

export const createCoupon = async (payload, adminId) => {
  if (payload.discountType === "percentage" && payload.discountValue > 100) {
    throw new ApiError(400, "Percentage discount cannot exceed 100");
  }
  const coupon = await Coupon.create({ ...payload, createdBy: adminId });
  return coupon;
};

export const listCoupons = async ({ page, limit, search, isActive }) => {
  const filter = {};
  if (search) filter.code = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  if (isActive != null) filter.isActive = isActive === "true";
  const [items, total] = await Promise.all([
    Coupon.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Coupon.countDocuments(filter),
  ]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

export const getCouponById = async (couponId) => {
  const coupon = await Coupon.findById(couponId).lean();
  if (!coupon) throw new ApiError(404, "Coupon not found");
  return coupon;
};

export const updateCoupon = async (couponId, payload) => {
  const coupon = await Coupon.findById(couponId);
  if (!coupon) throw new ApiError(404, "Coupon not found");
  Object.assign(coupon, payload);
  if (coupon.discountType === "percentage" && coupon.discountValue > 100) {
    throw new ApiError(400, "Percentage discount cannot exceed 100");
  }
  if (coupon.expiresAt <= coupon.startsAt) throw new ApiError(400, "Expiry must be after the start date");
  await coupon.save();
  return coupon;
};

export const setCouponStatus = async (couponId, isActive) => {
  const coupon = await Coupon.findByIdAndUpdate(couponId, { $set: { isActive } }, { returnDocument: "after", runValidators: true });
  if (!coupon) throw new ApiError(404, "Coupon not found");
  return coupon;
};

