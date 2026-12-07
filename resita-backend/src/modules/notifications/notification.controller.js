import asyncHandler from "../../utils/asyncHandler.js";
import { sendTransactionalEmail } from "./notification.service.js";

export const sendTestEmailController = asyncHandler(async (req, res) => {
  const result = await sendTransactionalEmail(req.validated.body);
  res.status(200).json({ success: true, message: "Email sent", data: result });
});
