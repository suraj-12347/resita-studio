import {
  cancelMyOrder,
  createOrder,
  getAllOrders,
  getMyOrderById,
  getMyOrders,
  updateOrderStatus,
} from "./order.service.js";

export const createOrderController = async (req, res) => {
  const result = await createOrder(req.auth.userId, req.validated.body);

  res.status(201).json({
    success: true,
    message:
      result.order.paymentMethod === "razorpay"
        ? "Order created. Complete online payment to confirm it."
        : "Order placed successfully. Payment will be collected on delivery.",
    data: result,
  });
};

export const getMyOrdersController = async (req, res) => {
  const result = await getMyOrders(req.auth.userId, req.validated.query);

  res.status(200).json({
    success: true,
    message: "Orders fetched successfully",
    data: result,
  });
};

export const getMyOrderByIdController = async (req, res) => {
  const result = await getMyOrderById(
    req.auth.userId,
    req.validated.params.orderId
  );

  res.status(200).json({
    success: true,
    message: "Order fetched successfully",
    data: result,
  });
};

export const cancelMyOrderController = async (req, res) => {
  const order = await cancelMyOrder(
    req.auth.userId,
    req.validated.params.orderId,
    req.validated.body.reason
  );

  res.status(200).json({
    success: true,
    message: "Order cancelled successfully and stock restored",
    data: { order },
  });
};

export const getAllOrdersController = async (req, res) => {
  const result = await getAllOrders(req.validated.query);

  res.status(200).json({
    success: true,
    message: "All orders fetched successfully",
    data: result,
  });
};

export const updateOrderStatusController = async (req, res) => {
  const order = await updateOrderStatus(
    req.validated.params.orderId,
    req.validated.body
  );

  res.status(200).json({
    success: true,
    message: "Order status updated successfully",
    data: { order },
  });
};
