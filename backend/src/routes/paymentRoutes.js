import { Router } from "express";
import * as paymentController from "../controllers/paymentController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { requireAdmin } from "../middlewares/roleMiddleware.js";
import { validateRequest } from "../middlewares/validationMiddleware.js";
import { paymentLimiter } from "../middlewares/rateLimitMiddleware.js";
import {
  initiatePaymentValidator,
  verifyPaymentValidator,
} from "../validators/paymentValidator.js";

const router = Router();

// Public payment provider metadata
router.get("/providers", paymentController.getProviders);

// Chapa webhook (rawBody captured by express.json verify hook in app.js)
router.post("/webhook/chapa", paymentController.chapaWebhook);

router.use(authenticate);

router.post(
  "/initiate",
  paymentLimiter,
  initiatePaymentValidator,
  validateRequest,
  paymentController.initiatePayment
);
router.get(
  "/verify/:txRef",
  paymentLimiter,
  verifyPaymentValidator,
  validateRequest,
  paymentController.verifyPayment
);
router.get("/my", paymentController.getMyPayments);
router.get("/", requireAdmin, paymentController.getAllPayments);

export default router;
