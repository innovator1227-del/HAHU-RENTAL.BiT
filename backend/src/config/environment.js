import dotenv from "dotenv";

dotenv.config();

const parseOrigins = (value) =>
  (value || "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",
  isTest: process.env.NODE_ENV === "test",
  port: Number(process.env.PORT) || 5000,
  frontendUrl: (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, ""),
  backendUrl: (process.env.BACKEND_URL || "http://localhost:5000").replace(/\/$/, ""),
  corsOrigins: parseOrigins(process.env.CORS_ORIGINS),

  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/hahu_rentals",

  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  cookieSecure: process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",

  defaultCurrency: (process.env.DEFAULT_CURRENCY || "ETB").toUpperCase(),
  addons: {
    gps: Number(process.env.ADDON_GPS_PRICE_PER_DAY) || 150,
    insurance: Number(process.env.ADDON_INSURANCE_PRICE_PER_DAY) || 350,
    childSeat: Number(process.env.ADDON_CHILD_SEAT_PRICE_PER_DAY) || 100,
  },

  payment: {
    provider: (process.env.PAYMENT_PROVIDER || "chapa").toLowerCase(),
    chapa: {
      secretKey: process.env.CHAPA_SECRET_KEY || "",
      publicKey: process.env.CHAPA_PUBLIC_KEY || "",
      webhookSecret: process.env.CHAPA_WEBHOOK_SECRET || "",
      apiBaseUrl: (process.env.CHAPA_API_BASE_URL || "https://api.chapa.co/v1").replace(/\/$/, ""),
      callbackUrl: process.env.CHAPA_CALLBACK_URL || "",
      returnUrl: process.env.CHAPA_RETURN_URL || "",
    },
  },

  maxUploadSizeBytes: (Number(process.env.MAX_UPLOAD_SIZE_MB) || 5) * 1024 * 1024,
};

export function validateEnvironment() {
  if (!env.jwtSecret) {
    if (env.isProduction) {
      throw new Error("JWT_SECRET environment variable is required in production.");
    }
    env.jwtSecret = "dev-only-insecure-secret-change-in-env";
  }

  if (!env.isTest && !process.env.MONGODB_URI && env.isProduction) {
    throw new Error("MONGODB_URI environment variable is required in production.");
  }
}

export default env;
