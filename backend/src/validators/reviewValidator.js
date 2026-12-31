import { body, param } from "express-validator";

export const createReviewValidator = [
  body("carId").isMongoId().withMessage("Valid car ID is required."),
  body("bookingId").optional().isMongoId().withMessage("Invalid booking ID."),
  body("rating").isInt({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5.").toInt(),
  body("comment")
    .trim()
    .isLength({ min: 5, max: 1000 })
    .withMessage("Review comment must be between 5 and 1000 characters."),
];

export const reviewCarParamValidator = [
  param("carId").isMongoId().withMessage("Invalid car ID."),
];

export const reviewIdParamValidator = [
  param("id").isMongoId().withMessage("Invalid review ID."),
];
