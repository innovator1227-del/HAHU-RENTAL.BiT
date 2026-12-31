import User from "../models/User.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { verifyAccessToken } from "../utils/generateToken.js";

function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies.accessToken) {
    return req.cookies.accessToken;
  }
  return null;
}

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw ApiError.unauthorized("Authentication token is required.");
  }

  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw ApiError.unauthorized("Session expired. Please log in again.", "TOKEN_EXPIRED");
    }
    throw ApiError.unauthorized("Invalid authentication token.", "INVALID_TOKEN");
  }

  const user = await User.findById(decoded.sub);
  if (!user) {
    throw ApiError.unauthorized("Account no longer exists.");
  }

  if (!user.isActive) {
    throw ApiError.forbidden("Your account has been deactivated. Contact support.", "ACCOUNT_DEACTIVATED");
  }

  if ((decoded.tokenVersion || 0) !== (user.tokenVersion || 0)) {
    throw ApiError.unauthorized("Session invalidated. Please log in again.", "TOKEN_REVOKED");
  }

  req.user = user;
  req.authToken = token;
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    return next();
  }
  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.sub);
    if (user && user.isActive && (decoded.tokenVersion || 0) === (user.tokenVersion || 0)) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens for public endpoints
  }
  next();
});
