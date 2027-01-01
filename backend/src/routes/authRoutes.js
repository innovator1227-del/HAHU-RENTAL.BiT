import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { validateRequest } from "../middlewares/validationMiddleware.js";
import { authLimiter } from "../middlewares/rateLimitMiddleware.js";
import {
  registerValidator,
  loginValidator,
  changePasswordValidator,
} from "../validators/authValidator.js";

const router = Router();

router.post(
  "/register",
  authLimiter,
  registerValidator,
  validateRequest,
  authController.register,
);
router.post(
  "/login",
  authLimiter,
  loginValidator,
  validateRequest,
  authController.login,
);
router.post(
  "/admin/login",
  authLimiter,
  loginValidator,
  validateRequest,
  authController.adminLogin,
);
router.post("/logout", authenticate, authController.logout);
router.get("/me", authenticate, authController.getMe);
router.patch(
  "/change-password",
  authenticate,
  changePasswordValidator,
  validateRequest,
  authController.changePassword,
);

export default router;
