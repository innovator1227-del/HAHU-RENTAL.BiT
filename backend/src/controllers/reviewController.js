import reviewService from "../services/reviewService.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createReview = asyncHandler(async (req, res) => {
  const review = await reviewService.createOrUpdateReview(req.user._id, req.body);
  return new ApiResponse(201, { review }, "Review submitted successfully.").send(res);
});

export const getCarReviews = asyncHandler(async (req, res) => {
  const reviews = await reviewService.getCarReviews(req.params.carId);
  return new ApiResponse(200, { reviews }, "Vehicle reviews retrieved.").send(res);
});

export const getRecentReviews = asyncHandler(async (req, res) => {
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 6));
  const reviews = await reviewService.getRecentReviews(limit);
  return new ApiResponse(200, { reviews }, "Recent reviews retrieved.").send(res);
});

export const deleteReview = asyncHandler(async (req, res) => {
  const result = await reviewService.deleteReview(req.params.id, req.user);
  return new ApiResponse(200, result, "Review deleted successfully.").send(res);
});
