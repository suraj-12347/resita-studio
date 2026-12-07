import asyncHandler from "../../utils/asyncHandler.js";
import * as service from "./review.service.js";

export const createReviewController = asyncHandler(async (req, res) => {
  const review = await service.createReview(req.auth.userId, req.validated.body);
  res.status(201).json({ success: true, message: "Review submitted for moderation", data: { review } });
});
export const listProductReviewsController = asyncHandler(async (req, res) => {
  const data = await service.listProductReviews(req.validated.params.productId, req.validated.query);
  res.json({ success: true, message: "Reviews fetched", data });
});
export const listMyReviewsController = asyncHandler(async (req, res) => {
  const data = await service.listMyReviews(req.auth.userId, req.validated.query);
  res.json({ success: true, message: "Your reviews fetched", data });
});
export const updateMyReviewController = asyncHandler(async (req, res) => {
  const review = await service.updateMyReview(req.auth.userId, req.validated.params.reviewId, req.validated.body);
  res.json({ success: true, message: "Review updated", data: { review } });
});
export const deleteMyReviewController = asyncHandler(async (req, res) => {
  const data = await service.deleteMyReview(req.auth.userId, req.validated.params.reviewId);
  res.json({ success: true, message: "Review deleted", data });
});
export const listReviewsForAdminController = asyncHandler(async (req, res) => {
  const data = await service.listReviewsForAdmin(req.validated.query);
  res.json({ success: true, message: "Reviews fetched", data });
});
export const moderateReviewController = asyncHandler(async (req, res) => {
  const review = await service.moderateReview(req.validated.params.reviewId, req.auth.userId, req.validated.body.status);
  res.json({ success: true, message: "Review moderated", data: { review } });
});
