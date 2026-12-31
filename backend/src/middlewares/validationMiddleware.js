import { validationResult } from "express-validator";
import ApiError from "../utils/ApiError.js";

export const validateRequest = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
    }));
    return next(ApiError.badRequest(formatted[0].message, formatted, "VALIDATION_ERROR"));
  }
  next();
};

export default validateRequest;
