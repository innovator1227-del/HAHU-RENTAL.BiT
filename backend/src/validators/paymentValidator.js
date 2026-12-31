import { body, param } from "express-validator";

export const initiatePaymentValidator = [
  body("bookingId").isMongoId().withMessage("Valid booking ID is required."),
  body("provider")
    .optional()
    .isIn(["chapa"])
    .withMessage("Currently supported payment provider: chapa."),
];

export const verifyPaymentValidator = [
  param("txRef")
    .trim()
    .notEmpty()
    .withMessage("Transaction reference is required.")
    .isLength({ max: 120 }),
];
