import { Router } from "express";
import * as adminController from "../controllers/adminController.js";
import { authenticate } from "../middlewares/authMiddleware.js";
import { requireAdmin } from "../middlewares/roleMiddleware.js";

const router = Router();

// Public platform stats & settings used by Home and Booking pages
router.get("/public/stats", adminController.getPublicStats);
router.get("/public/settings", adminController.getPublicSettings);

// Protected admin endpoints
router.use(authenticate, requireAdmin);
router.get("/dashboard", adminController.getDashboardOverview);
router.get("/settings", adminController.getSettings);
router.patch("/settings", adminController.updateSettings);

export default router;
