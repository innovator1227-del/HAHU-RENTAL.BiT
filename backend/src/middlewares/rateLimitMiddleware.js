import rateLimit from "express-rate-limit";
import env from "../config/environment.js";

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max: env.isTest ? 1000 : max,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message,
      code: "RATE_LIMIT_EXCEEDED",
    },
  });

export const apiLimiter = createLimiter(
  15 * 60 * 1000,
  300,
  "Too many requests from this IP. Please try again later."
);

export const authLimiter = createLimiter(
  15 * 60 * 1000,
  30,
  "Too many authentication attempts. Please wait 15 minutes and try again."
);

export const paymentLimiter = createLimiter(
  15 * 60 * 1000,
  40,
  "Too many payment requests. Please try again shortly."
);
