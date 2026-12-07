import {
  createCoupon,
  getCouponById,
  listCoupons,
  setCouponStatus,
  updateCoupon,
  validateCoupon,
} from "./coupon.service.js";

export const validateCouponController = async (req, res) => {
  const data = await validateCoupon(req.auth.userId, req.validated.body.code);
  res.status(200).json({ success: true, message: "Coupon applied successfully", data });
};

export const createCouponController = async (req, res) => {
  const coupon = await createCoupon(req.validated.body, req.auth.userId);
  res.status(201).json({ success: true, message: "Coupon created successfully", data: { coupon } });
};

export const listCouponsController = async (req, res) => {
  const data = await listCoupons(req.validated.query);
  res.status(200).json({ success: true, message: "Coupons fetched successfully", data });
};

export const getCouponController = async (req, res) => {
  const coupon = await getCouponById(req.validated.params.couponId);
  res.status(200).json({ success: true, message: "Coupon fetched successfully", data: { coupon } });
};

export const updateCouponController = async (req, res) => {
  const coupon = await updateCoupon(req.validated.params.couponId, req.validated.body);
  res.status(200).json({ success: true, message: "Coupon updated successfully", data: { coupon } });
};

export const couponStatusController = async (req, res) => {
  const coupon = await setCouponStatus(req.validated.params.couponId, req.validated.body.isActive);
  res.status(200).json({ success: true, message: "Coupon status updated successfully", data: { coupon } });
};
