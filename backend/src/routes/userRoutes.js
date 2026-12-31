import { Router } from "express";
import * as userController from "../controllers/userController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { requireAdmin } from "../middlewares/roleMiddleware.js";
import { validateRequest } from "../middlewares/validationMiddleware.js";
import {
  updateProfileValidator,
  updateUserRoleValidator,
  updateUserStatusValidator,
  userIdParamValidator,
} from "../validators/userValidator.js";

const router = Router();

router.use(authenticate);

// Authenticated user self-service routes
router.get("/profile", userController.getProfile);
router.patch("/profile", updateProfileValidator, validateRequest, userController.updateProfile);
router.get("/activity", userController.getActivity);
router.get("/favorites", userController.getFavorites);
router.post("/favorites/:carId", userController.toggleFavorite);

// Admin-only user management routes
router.get("/", requireAdmin, userController.listUsers);
router.get("/:id", requireAdmin, userIdParamValidator, validateRequest, userController.getUserById);
router.patch(
  "/:id/role",
  requireAdmin,
  updateUserRoleValidator,
  validateRequest,
  userController.updateUserRole
);
router.patch(
  "/:id/status",
  requireAdmin,
  updateUserStatusValidator,
  validateRequest,
  userController.updateUserStatus
);

export default router;
