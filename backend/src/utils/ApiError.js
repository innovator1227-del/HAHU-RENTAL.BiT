export default class ApiError extends Error {
  constructor(statusCode, message, details = null, code = null) {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.details = details;
    this.code = code;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message, details = null, code = "BAD_REQUEST") {
    return new ApiError(400, message, details, code);
  }

  static unauthorized(message = "Authentication required.", code = "UNAUTHORIZED") {
    return new ApiError(401, message, null, code);
  }

  static forbidden(message = "You do not have permission to perform this action.", code = "FORBIDDEN") {
    return new ApiError(403, message, null, code);
  }

  static notFound(message = "Resource not found.", code = "NOT_FOUND") {
    return new ApiError(404, message, null, code);
  }

  static conflict(message, details = null, code = "CONFLICT") {
    return new ApiError(409, message, details, code);
  }

  static serviceUnavailable(message, code = "SERVICE_UNAVAILABLE") {
    return new ApiError(503, message, null, code);
  }
}
