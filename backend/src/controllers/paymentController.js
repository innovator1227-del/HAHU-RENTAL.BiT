import paymentService from "../services/paymentService.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getProviders = asyncHandler(async (_req, res) => {
  const providers = paymentService.getProviders();
  return new ApiResponse(200, { providers }, "Payment providers retrieved.").send(res);
});

export const initiatePayment = asyncHandler(async (req, res) => {
  const result = await paymentService.initiatePayment(req.user, req.body);
  return new ApiResponse(
    201,
    result,
    result.reused
      ? "Resuming existing pending payment session."
      : "Payment initialized. Redirect customer to checkoutUrl."
  ).send(res);
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const result = await paymentService.verifyPayment(req.params.txRef, req.user);
  return new ApiResponse(
    200,
    result,
    result.payment.status === "Success"
      ? "Payment verified successfully."
      : `Payment status is ${result.payment.status}.`
  ).send(res);
});

export const chapaWebhook = asyncHandler(async (req, res) => {
  const rawBody = req.rawBody || req.body;
  const parsedBody =
    typeof req.body === "string" || Buffer.isBuffer(req.body)
      ? JSON.parse(req.body.toString("utf8"))
      : req.body;

  const result = await paymentService.handleChapaWebhook(rawBody, req.headers, parsedBody);
  return res.status(200).json({ success: true, data: result });
});

export const getMyPayments = asyncHandler(async (req, res) => {
  const { payments, meta } = await paymentService.listUserPayments(req.user._id, req.query);
  return new ApiResponse(200, { payments }, "Payment history retrieved.", meta).send(res);
});

export const getAllPayments = asyncHandler(async (req, res) => {
  const { payments, meta } = await paymentService.listAllPayments(req.query);
  return new ApiResponse(200, { payments }, "All payments retrieved.", meta).send(res);
});
