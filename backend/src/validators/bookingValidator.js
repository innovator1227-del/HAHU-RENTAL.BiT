import { body, param } from "express-validator";
import { BOOKING_STATUSES } from "../models/Booking.js";

export const createBookingValidator = [
  body("carId").isMongoId().withMessage("Valid car ID is required."),
  body("pickupDate").isISO8601().withMessage("Valid pickup date is required."),
  body("returnDate").isISO8601().withMessage("Valid return date is required."),
  body("pickupLocation")
    .trim()
    .notEmpty()
    .withMessage("Pickup location is required.")
    .isLength({ max: 200 }),
  body("returnLocation")
    .trim()
    .notEmpty()
    .withMessage("Return location is required.")
    .isLength({ max: 200 }),
  body("options.gps").optional().isBoolean(),
  body("options.insurance").optional().isBoolean(),
  body("options.childSeat").optional().isBoolean(),
  body("notes").optional().trim().isLength({ max: 1000 }),
];

export const updateBookingStatusValidator = [
  param("id").isMongoId().withMessage("Invalid booking ID."),
  body("status")
    .isIn(BOOKING_STATUSES)
    .withMessage(`Status must be one of: ${BOOKING_STATUSES.join(", ")}.`),
  body("reason").optional().trim().isLength({ max: 500 }),
];

export const cancelBookingValidator = [
  param("id").isMongoId().withMessage("Invalid booking ID."),
  body("reason").optional().trim().isLength({ max: 500 }),
];

export const bookingIdParamValidator = [
  param("id").isMongoId().withMessage("Invalid booking ID."),
];
