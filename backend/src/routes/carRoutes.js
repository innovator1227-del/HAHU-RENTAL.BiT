import { Router } from "express";
import * as carController from "../controllers/carController.js";
import { authenticate, optionalAuth } from "../middlewares/authMiddleware.js";
import { requireAdmin } from "../middlewares/roleMiddleware.js";
import { validateRequest } from "../middlewares/validationMiddleware.js";
import { uploadCarImages } from "../middlewares/uploadMiddleware.js";
import {
  createCarValidator,
  updateCarValidator,
  carIdParamValidator,
  listCarsQueryValidator,
} from "../validators/carValidator.js";

const router = Router();

// Public vehicle browsing endpoints
router.get("/featured", carController.getFeaturedCars);
router.get("/filters", carController.getFilterMetadata);
router.get(
  "/",
  optionalAuth,
  listCarsQueryValidator,
  validateRequest,
  carController.listCars,
);
router.get(
  "/:id",
  optionalAuth,
  carIdParamValidator,
  validateRequest,
  carController.getCarById,
);

// Admin-only vehicle management endpoints
router.post(
  "/",
  authenticate,
  requireAdmin,
  uploadCarImages.array("images", 6),
  createCarValidator,
  validateRequest,
  carController.createCar,
);
router.put(
  "/:id",
  authenticate,
  requireAdmin,
  uploadCarImages.array("images", 6),
  updateCarValidator,
  validateRequest,
  carController.updateCar,
);
router.patch(
  "/:id",
  authenticate,
  requireAdmin,
  uploadCarImages.array("images", 6),
  updateCarValidator,
  validateRequest,
  carController.updateCar,
);
router.delete(
  "/:id",
  authenticate,
  requireAdmin,
  carIdParamValidator,
  validateRequest,
  carController.deleteCar,
);
router.post(
  "/:id/images",
  authenticate,
  requireAdmin,
  carIdParamValidator,
  validateRequest,
  uploadCarImages.array("images", 6),
  carController.uploadImages,
);
router.delete(
  "/:id/images",
  authenticate,
  requireAdmin,
  carIdParamValidator,
  validateRequest,
  carController.removeImage,
);

export default router;
