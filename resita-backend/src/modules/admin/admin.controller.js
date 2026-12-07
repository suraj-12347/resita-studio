import asyncHandler from "../../utils/asyncHandler.js";
import * as service from "./admin.service.js";

export const dashboardController = asyncHandler(async (req, res) => {
  const data = await service.getDashboard();
  res.json({ success: true, message: "Dashboard data fetched", data });
});
export const customersController = asyncHandler(async (req, res) => {
  const data = await service.listCustomers(req.validated.query);
  res.json({ success: true, message: "Customers fetched", data });
});
export const updateCustomerStatusController = asyncHandler(async (req, res) => {
  const user = await service.updateCustomerStatus(req.validated.params.userId, req.validated.body.status, req.auth.userId);
  res.json({ success: true, message: "Customer status updated", data: { user } });
});
export const salesOverviewController = asyncHandler(async (req, res) => {
  const days = req.validated.query.days;
  const data = await service.getSalesOverview({ days });
  res.json({ success: true, message: "Sales overview fetched", data });
});
