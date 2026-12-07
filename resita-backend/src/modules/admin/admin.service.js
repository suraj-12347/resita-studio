import User from "../../models/User.model.js";
import Order from "../../models/Order.model.js";
import Product from "../../models/Product.model.js";
import Coupon from "../../models/Coupon.model.js";
import Review from "../../models/Review.model.js";
import Session from "../../models/Session.model.js";
import Payment from "../../models/Payment.model.js";
import ApiError from "../../utils/ApiError.js";

export const getDashboard = async () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const [
    users, activeUsers, products, activeProducts, orders, pendingOrders,
    paidTotals, todayOrders, lowStockProducts, pendingReviews, recentOrders,
  ] = await Promise.all([
    User.countDocuments({ role: "customer" }),
    User.countDocuments({ role: "customer", status: "active" }),
    Product.countDocuments({ deletedAt: null }),
    Product.countDocuments({ deletedAt: null, isActive: true, isPublished: true }),
    Order.countDocuments(),
    Order.countDocuments({ orderStatus: { $in: ["pending", "pending_payment", "confirmed", "processing"] } }),
    Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, revenue: { $sum: "$totalAmount" }, count: { $sum: 1 } } },
    ]),
    Order.countDocuments({ createdAt: { $gte: start } }),
    Product.countDocuments({
      deletedAt: null,
      isActive: true,
      hasVariants: false,
      $expr: { $lte: ["$stock", "$lowStockThreshold"] },
    }),
    Review.countDocuments({ status: "pending" }),
    Order.find().populate("user", "name email").sort({ createdAt: -1 }).limit(8).lean(),
  ]);

  return {
    summary: {
      customers: users,
      activeCustomers: activeUsers,
      products,
      activeProducts,
      orders,
      pendingOrders,
      paidRevenue: paidTotals[0]?.revenue || 0,
      successfulPayments: paidTotals[0]?.count || 0,
      ordersToday: todayOrders,
      lowStockProducts,
      pendingReviews,
    },
    recentOrders,
  };
};

export const listCustomers = async (query) => {
  const filter = { role: "customer" };
  if (query.status) filter.status = query.status;
  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { name: { $regex: escaped, $options: "i" } },
      { email: { $regex: escaped, $options: "i" } },
      { phone: { $regex: escaped, $options: "i" } },
    ];
  }
  const [customers, total] = await Promise.all([
    User.find(filter).select("name email phone avatar status isEmailVerified isPhoneVerified createdAt lastLoginAt")
      .sort({ createdAt: -1 }).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
    User.countDocuments(filter),
  ]);
  return { customers, pagination: { page: query.page, limit: query.limit, total, pages: Math.ceil(total / query.limit) } };
};

export const updateCustomerStatus = async (userId, status, adminId) => {
  if (String(userId) === String(adminId)) throw new ApiError(400, "You cannot change your own account status here");
  const user = await User.findOneAndUpdate(
    { _id: userId, role: "customer" },
    { $set: { status } },
    { returnDocument: "after", runValidators: true }
  ).select("name email phone role status");
  if (!user) throw new ApiError(404, "Customer not found");
  if (status !== "active") {
    await Session.updateMany(
      { user: user._id, revokedAt: null },
      { $set: { revokedAt: new Date(), revokeReason: "admin_action" } }
    );
  }
  return user;
};

export const getSalesOverview = async ({ days = 30 } = {}) => {
  const from = new Date();
  from.setDate(from.getDate() - days);
  const rows = await Payment.aggregate([
    { $match: { status: "paid", createdAt: { $gte: from } } },
    { $group: {
      _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
      revenue: { $sum: "$amount" },
      payments: { $sum: 1 },
    } },
    { $sort: { _id: 1 } },
  ]);
  return { days, from, to: new Date(), rows };
};
