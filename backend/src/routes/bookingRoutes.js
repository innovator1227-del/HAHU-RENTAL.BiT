import { Router } from "express";
import * as bookingController from "../controllers/bookingController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { requireAdmin } from "../middlewares/roleMiddleware.js";
import { validateRequest } from "../middlewares/validationMiddleware.js";
import {
  createBookingValidator,
  updateBookingStatusValidator,
  cancelBookingValidator,
  bookingIdParamValidator,
} from "../validators/bookingValidator.js";

const router = Router();

// Public availability check
router.get("/availability", bookingController.checkAvailability);

router.use(authenticate);

// Authenticated user booking endpoints
router.post(
  "/",
  createBookingValidator,
  validateRequest,
  bookingController.createBooking,
);
router.get("/my", bookingController.getMyBookings);

// Admin all-bookings endpoint (must come before /:id)
router.get("/", requireAdmin, bookingController.getAllBookings);

router.get(
  "/:id",
  bookingIdParamValidator,
  validateRequest,
  bookingController.getBookingById,
);
router.patch(
  "/:id/cancel",
  cancelBookingValidator,
  validateRequest,
  bookingController.cancelBooking,
);
router.patch(
  "/:id/status",
  requireAdmin,
  updateBookingStatusValidator,
  validateRequest,
  bookingController.updateBookingStatus,
);

export default router;
