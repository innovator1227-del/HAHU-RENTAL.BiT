import ApiError from "../utils/ApiError.js";
import env from "../config/environment.js";

export const notFoundHandler = (req, _res, next) => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found.`));
};

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error.";
  let code = err.code || "INTERNAL_ERROR";
  let details = err.details || null;

  if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid identifier format for field "${err.path}".`;
    code = "INVALID_ID";
  } else if (err.name === "ValidationError" && err.errors) {
    statusCode = 400;
    details = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    message = details[0]?.message || "Validation failed.";
    code = "VALIDATION_ERROR";
  } else if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || "field";
    message = `A record with this ${field} already exists.`;
    code = "DUPLICATE_KEY";
  } else if (err.name === "MulterError") {
    statusCode = 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Uploaded image exceeds the maximum allowed size."
        : err.message;
    code = "UPLOAD_ERROR";
  } else if (statusCode === 500 && env.isProduction) {
    message = "An unexpected server error occurred.";
  }

  if (!env.isTest && statusCode >= 500) {
    console.error(`[ERROR] ${statusCode} ${code}:`, err.message);
  }

  const response = {
    success: false,
    message,
    code,
  };

  if (details) {
    response.details = details;
  }

  if (!env.isProduction && !env.isTest && statusCode >= 500) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
};
