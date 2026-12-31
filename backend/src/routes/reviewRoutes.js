import { Router } from "express";
import * as reviewController from "../controllers/reviewController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { validateRequest } from "../middlewares/validationMiddleware.js";
import {
  createReviewValidator,
  reviewCarParamValidator,
  reviewIdParamValidator,
} from "../validators/reviewValidator.js";

const router = Router();

router.get("/recent", reviewController.getRecentReviews);
router.get("/car/:carId", reviewCarParamValidator, validateRequest, reviewController.getCarReviews);

router.post(
  "/",
  authenticate,
  createReviewValidator,
  validateRequest,
  reviewController.createReview
);
router.delete(
  "/:id",
  authenticate,
  reviewIdParamValidator,
  validateRequest,
  reviewController.deleteReview
);

export default router;
