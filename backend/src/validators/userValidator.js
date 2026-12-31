import { body, param } from "express-validator";

export const updateProfileValidator = [
  body("fullName")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Full name must be between 2 and 100 characters."),
  body("phone")
    .optional()
    .trim()
    .isLength({ max: 25 })
    .withMessage("Phone number is too long."),
  body("address")
    .optional()
    .trim()
    .isLength({ max: 250 })
    .withMessage("Address is too long."),
  body("driverLicenseNumber")
    .optional()
    .trim()
    .isLength({ max: 60 })
    .withMessage("Driver license number is too long."),
  body("notificationPreferences.emailNotifications").optional().isBoolean(),
  body("notificationPreferences.bookingReminders").optional().isBoolean(),
  body("notificationPreferences.promotionalOffers").optional().isBoolean(),
];

export const updateUserRoleValidator = [
  param("id").isMongoId().withMessage("Invalid user ID."),
  body("role").isIn(["user", "admin"]).withMessage("Role must be user or admin."),
];

export const updateUserStatusValidator = [
  param("id").isMongoId().withMessage("Invalid user ID."),
  body("isActive").isBoolean().withMessage("isActive must be a boolean value."),
];

export const userIdParamValidator = [
  param("id").isMongoId().withMessage("Invalid user ID."),
];
