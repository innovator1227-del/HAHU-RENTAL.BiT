import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import env, { validateEnvironment } from "./config/environment.js";
import { UPLOADS_DIR } from "./middlewares/uploadMiddleware.js";
import { apiLimiter } from "./middlewares/rateLimitMiddleware.js";
import {
  notFoundHandler,
  errorHandler,
} from "./middlewares/errorMiddleware.js";
import { stripMongoOperators } from "./utils/sanitize.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import carRoutes from "./routes/carRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";

validateEnvironment();

const app = express();

app.set("trust proxy", 1);

// Security headers (allow cross-origin image loading for uploaded car photos)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

// CORS configuration
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || env.corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      if (!env.isProduction) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS."));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "x-chapa-signature",
      "chapa-signature",
    ],
  }),
);

if (!env.isTest) {
  app.use(morgan(env.isProduction ? "combined" : "dev"));
}

// Parse JSON and keep rawBody buffer for webhook HMAC signature verification
app.use(
  express.json({
    limit: "1mb",
    verify(req, _res, buf) {
      req.rawBody = buf;
    },
  }),
);
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// Basic NoSQL operator stripping on parsed inputs
app.use((req, _res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = stripMongoOperators(req.body);
  }
  if (req.query && typeof req.query === "object") {
    req.query = stripMongoOperators(req.query);
  }
  next();
});

// Serve uploaded vehicle images safely
app.use("/uploads", express.static(UPLOADS_DIR));

// Health check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "HAHU Rentals API is running.",
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
  });
});

// Rate limit API endpoints
app.use("/api", apiLimiter);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reviews", reviewRoutes);

// 404 & Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
