import authService from "../services/authService.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";
import { getAuthCookieOptions } from "../utils/generateToken.js";

export const register = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body);
  res.cookie("accessToken", token, getAuthCookieOptions());
  return new ApiResponse(201, { user, token }, "Account registered successfully.").send(res);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;
  const { user, token } = await authService.login({
    email,
    password,
    expectedRole: role,
  });
  res.cookie("accessToken", token, getAuthCookieOptions());
  return new ApiResponse(200, { user, token }, "Signed in successfully.").send(res);
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await authService.login({
    email,
    password,
    expectedRole: "admin",
  });
  res.cookie("accessToken", token, getAuthCookieOptions());
  return new ApiResponse(200, { user, token }, "Administrator signed in successfully.").send(res);
});

export const logout = asyncHandler(async (req, res) => {
  if (req.user) {
    await authService.invalidateSessions(req.user._id);
  }
  res.clearCookie("accessToken", { ...getAuthCookieOptions(), maxAge: undefined });
  return new ApiResponse(200, null, "Logged out successfully.").send(res);
});

export const getMe = asyncHandler(async (req, res) => {
  return new ApiResponse(200, { user: req.user }, "Current user retrieved.").send(res);
});

export const changePassword = asyncHandler(async (req, res) => {
  const { user, token } = await authService.changePassword(req.user._id, req.body);
  res.cookie("accessToken", token, getAuthCookieOptions());
  return new ApiResponse(200, { user, token }, "Password changed successfully.").send(res);
});
