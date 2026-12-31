import { body, param, query } from "express-validator";

const VALID_CATEGORIES = ["Economy", "Sedan", "SUV", "Luxury", "VIP", "Van", "Pickup"];
const VALID_TRANSMISSIONS = ["Automatic", "Manual"];
const VALID_FUELS = ["Petrol", "Diesel", "Hybrid", "Electric"];

export const createCarValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Vehicle name is required.")
    .isLength({ max: 120 })
    .withMessage("Vehicle name cannot exceed 120 characters."),
  body("brand").trim().notEmpty().withMessage("Brand is required."),
  body("model").optional().trim().isLength({ max: 60 }),
  body("year")
    .optional()
    .isInt({ min: 1990, max: new Date().getFullYear() + 2 })
    .withMessage("Invalid model year.")
    .toInt(),
  body("category")
    .optional()
    .isIn(VALID_CATEGORIES)
    .withMessage("Invalid vehicle category."),
  body("transmission")
    .optional()
    .isIn(VALID_TRANSMISSIONS)
    .withMessage("Invalid transmission type."),
  body("fuelType").optional().isIn(VALID_FUELS).withMessage("Invalid fuel type."),
  body("seats").optional().isInt({ min: 1, max: 60 }).toInt(),
  body("plateNumber").optional({ values: "falsy" }).trim().isLength({ max: 30 }),
  body("description").trim().notEmpty().withMessage("Description is required."),
  body("place").trim().notEmpty().withMessage("Location is required."),
  body("pricePerDay")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Price per day must be greater than zero.")
    .toFloat(),
  body("price")
    .optional()
    .isFloat({ gt: 0 })
    .withMessage("Price must be greater than zero.")
    .toFloat(),
  body("currency").optional().isIn(["ETB", "USD"]),
  body("isAvailable").optional().isBoolean().toBoolean(),
  body("isFeatured").optional().isBoolean().toBoolean(),
  body("isActive").optional().isBoolean().toBoolean(),
];

export const updateCarValidator = [
  param("id").isMongoId().withMessage("Invalid car ID."),
  body("name").optional().trim().notEmpty().isLength({ max: 120 }),
  body("brand").optional().trim().notEmpty().isLength({ max: 60 }),
  body("model").optional().trim().isLength({ max: 60 }),
  body("year").optional().isInt({ min: 1990, max: new Date().getFullYear() + 2 }).toInt(),
  body("category").optional().isIn(VALID_CATEGORIES),
  body("transmission").optional().isIn(VALID_TRANSMISSIONS),
  body("fuelType").optional().isIn(VALID_FUELS),
  body("seats").optional().isInt({ min: 1, max: 60 }).toInt(),
  body("description").optional().trim().notEmpty(),
  body("place").optional().trim().notEmpty(),
  body("pricePerDay").optional().isFloat({ gt: 0 }).toFloat(),
  body("price").optional().isFloat({ gt: 0 }).toFloat(),
  body("currency").optional().isIn(["ETB", "USD"]),
  body("isAvailable").optional().isBoolean().toBoolean(),
  body("isFeatured").optional().isBoolean().toBoolean(),
  body("isActive").optional().isBoolean().toBoolean(),
];

export const carIdParamValidator = [
  param("id").isMongoId().withMessage("Invalid car ID."),
];

export const listCarsQueryValidator = [
  query("page").optional().isInt({ min: 1 }).toInt(),
  query("limit").optional().isInt({ min: 1, max: 100 }).toInt(),
  query("minPrice").optional().isFloat({ min: 0 }).toFloat(),
  query("maxPrice").optional().isFloat({ min: 0 }).toFloat(),
  query("seats").optional().isInt({ min: 1 }).toInt(),
  query("pickupDate").optional().isISO8601(),
  query("returnDate").optional().isISO8601(),
];
