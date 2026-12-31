import ApiError from "../utils/ApiError.js";

export const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    return next(ApiError.unauthorized("Authentication required."));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(
      ApiError.forbidden("You do not have sufficient permissions to access this resource.")
    );
  }

  next();
};

export const requireAdmin = authorizeRoles("admin");
export const requireUser = authorizeRoles("user", "admin");
