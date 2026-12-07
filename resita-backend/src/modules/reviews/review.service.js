import mongoose from "mongoose";
import Review from "../../models/Review.model.js";
import Order from "../../models/Order.model.js";
import Product from "../../models/Product.model.js";
import ApiError from "../../utils/ApiError.js";

const refreshProductRating = async (productId) => {
  const [summary] = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(String(productId)),
        status: "approved",
      },
    },
    {
      $group: {
        _id: "$product",
        averageRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  await Product.updateOne(
    { _id: productId },
    {
      $set: {
        averageRating: summary
          ? Math.round(summary.averageRating * 100) / 100
          : 0,
        reviewCount: summary?.reviewCount || 0,
      },
    }
  );
};

export const createReview = async (userId, payload) => {
  const [order, product] = await Promise.all([
    Order.findOne({ _id: payload.orderId, user: userId }),
    Product.findOne({
      _id: payload.productId,
      isActive: true,
      isPublished: true,
      deletedAt: null,
    }),
  ]);

  if (!order) throw new ApiError(404, "Order not found");
  if (!product) throw new ApiError(404, "Product not found");

  if (order.orderStatus !== "delivered") {
    throw new ApiError(
      409,
      "You can review a product only after its order is delivered"
    );
  }

  const purchased = order.items.some(
    (item) => String(item.product) === String(product._id)
  );

  if (!purchased) {
    throw new ApiError(403, "This product was not part of the selected order");
  }

  const existing = await Review.findOne({
    product: product._id,
    user: userId,
    order: order._id,
  });

  if (existing) {
    throw new ApiError(
      409,
      "You have already reviewed this product for this order"
    );
  }

  try {
    return await Review.create({
      product: product._id,
      user: userId,
      order: order._id,
      rating: payload.rating,
      title: payload.title,
      comment: payload.comment,
      images: payload.images,
      isVerifiedPurchase: true,
      status: "pending",
    });
  } catch (error) {
    // The unique compound index is the final protection against concurrent duplicates.
    if (error?.code === 11000) {
      throw new ApiError(
        409,
        "You have already reviewed this product for this order"
      );
    }
    throw error;
  }
};

export const listProductReviews = async (productId, query) => {
  const product = await Product.findOne({
    _id: productId,
    isActive: true,
    isPublished: true,
    deletedAt: null,
  }).select("_id");

  if (!product) throw new ApiError(404, "Product not found");

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    highest: { rating: -1, createdAt: -1 },
    lowest: { rating: 1, createdAt: -1 },
  };

  const filter = { product: productId, status: "approved" };

  const [reviews, total, stats] = await Promise.all([
    Review.find(filter)
      .populate("user", "name avatar")
      .sort(sortMap[query.sort])
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean(),
    Review.countDocuments(filter),
    Review.aggregate([
      { $match: filter },
      {
        $group: {
          _id: null,
          averageRating: { $avg: "$rating" },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  return {
    reviews,
    summary: {
      averageRating: stats[0]
        ? Math.round(stats[0].averageRating * 100) / 100
        : 0,
      reviewCount: stats[0]?.count || 0,
    },
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      pages: Math.ceil(total / query.limit),
    },
  };
};

export const listMyReviews = async (userId, query) => {
  const filter = { user: userId };

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("product", "name slug images")
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean(),
    Review.countDocuments(filter),
  ]);

  return {
    reviews,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      pages: Math.ceil(total / query.limit),
    },
  };
};

export const updateMyReview = async (userId, reviewId, payload) => {
  const review = await Review.findOne({ _id: reviewId, user: userId });

  if (!review) throw new ApiError(404, "Review not found");

  if (review.status !== "pending") {
    throw new ApiError(409, "Only pending reviews can be edited");
  }

  for (const key of ["rating", "title", "comment", "images"]) {
    if (payload[key] !== undefined) review[key] = payload[key];
  }

  await review.save();
  return review;
};

export const deleteMyReview = async (userId, reviewId) => {
  const review = await Review.findOne({ _id: reviewId, user: userId });

  if (!review) throw new ApiError(404, "Review not found");

  if (review.status === "approved") {
    throw new ApiError(
      409,
      "Approved reviews cannot be deleted by customers"
    );
  }

  await review.deleteOne();

  return { id: String(reviewId), deleted: true };
};

export const listReviewsForAdmin = async (query) => {
  const filter = {};

  if (query.status) filter.status = query.status;
  if (query.productId) filter.product = query.productId;

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate("user", "name email")
      .populate("product", "name slug")
      .sort({ createdAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean(),
    Review.countDocuments(filter),
  ]);

  return {
    reviews,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      pages: Math.ceil(total / query.limit),
    },
  };
};

export const moderateReview = async (reviewId, adminId, status) => {
  const review = await Review.findById(reviewId);

  if (!review) throw new ApiError(404, "Review not found");

  const previousStatus = review.status;

  review.status = status;
  review.moderatedBy = adminId;
  review.moderatedAt = new Date();

  await review.save();

  if (previousStatus !== status) {
    await refreshProductRating(review.product);
  }

  return review;
};
