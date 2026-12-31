import userService from "../services/userService.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user._id);
  return new ApiResponse(200, { user }, "Profile retrieved.").send(res);
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body);
  return new ApiResponse(200, { user }, "Profile updated successfully.").send(res);
});

export const getActivity = asyncHandler(async (req, res) => {
  const activity = await userService.getUserActivity(req.user._id);
  return new ApiResponse(200, activity, "User activity retrieved.").send(res);
});

export const getFavorites = asyncHandler(async (req, res) => {
  const favorites = await userService.getFavorites(req.user._id);
  return new ApiResponse(200, { cars: favorites }, "Favorite vehicles retrieved.").send(res);
});

export const toggleFavorite = asyncHandler(async (req, res) => {
  const result = await userService.toggleFavorite(req.user._id, req.params.carId);
  return new ApiResponse(
    200,
    result,
    result.isFavorite ? "Added to favorites." : "Removed from favorites."
  ).send(res);
});

export const listUsers = asyncHandler(async (req, res) => {
  const { users, meta } = await userService.listUsers(req.query);
  return new ApiResponse(200, { users }, "Users retrieved.", meta).send(res);
});

export const getUserById = asyncHandler(async (req, res) => {
  const result = await userService.getUserById(req.params.id);
  return new ApiResponse(200, result, "User details retrieved.").send(res);
});

export const updateUserRole = asyncHandler(async (req, res) => {
  const user = await userService.updateUserRole(req.params.id, req.body.role, req.user._id);
  return new ApiResponse(200, { user }, "User role updated successfully.").send(res);
});

export const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await userService.updateUserStatus(
    req.params.id,
    req.body.isActive,
    req.user._id
  );
  return new ApiResponse(
    200,
    { user },
    user.isActive ? "User account activated." : "User account deactivated."
  ).send(res);
});
