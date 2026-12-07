import {
  createGatewayOrder,
  handleRazorpayWebhook,
  verifyPayment,
} from "./payment.service.js";

export const createGatewayOrderController = async (req, res) => {
  const result = await createGatewayOrder(
    req.auth.userId,
    req.validated.params.orderId
  );

  res.status(201).json({
    success: true,
    message: "Razorpay order created successfully",
    data: result,
  });
};

export const verifyPaymentController = async (req, res) => {
  const result = await verifyPayment(req.auth.userId, req.validated.body);

  res.status(200).json({
    success: true,
    message: "Payment verified successfully",
    data: result,
  });
};

export const razorpayWebhookController = async (req, res) => {
  const result = await handleRazorpayWebhook({
    rawBody: req.rawBody,
    signature: req.headers["x-razorpay-signature"],
    eventId: req.headers["x-razorpay-event-id"],
  });

  res.status(200).json({
    success: true,
    message: "Webhook received",
    data: result,
  });
};
