import carService from "../services/carService.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import env from "../config/environment.js";

function buildFileUrls(files = []) {
  return files.map((file) => `${env.backendUrl}/uploads/${file.filename}`);
}

export const listCars = asyncHandler(async (req, res) => {
  const includeInactive = req.user?.role === "admin" && req.query.includeInactive === "true";
  const { cars, meta } = await carService.listCars(req.query, includeInactive);
  return new ApiResponse(200, { cars }, "Vehicles retrieved.", meta).send(res);
});

export const getFeaturedCars = asyncHandler(async (req, res) => {
  const limit = Math.min(12, Math.max(1, Number(req.query.limit) || 6));
  const result = await carService.getFeaturedAndPopular(limit);
  return new ApiResponse(200, result, "Featured and popular vehicles retrieved.").send(res);
});

export const getFilterMetadata = asyncHandler(async (_req, res) => {
  const metadata = await carService.getFilterMetadata();
  return new ApiResponse(200, metadata, "Filter metadata retrieved.").send(res);
});

export const getCarById = asyncHandler(async (req, res) => {
  const includeInactive = req.user?.role === "admin";
  const car = await carService.getCarById(req.params.id, includeInactive);
  return new ApiResponse(200, { car }, "Vehicle details retrieved.").send(res);
});

export const createCar = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (req.files && req.files.length > 0) {
    const uploaded = buildFileUrls(req.files);
    payload.images = [...(Array.isArray(payload.images) ? payload.images : []), ...uploaded];
    if (!payload.image) payload.image = uploaded[0];
  }
  const car = await carService.createCar(payload, req.user._id);
  return new ApiResponse(201, { car }, "Vehicle created successfully.").send(res);
});

export const updateCar = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  if (req.files && req.files.length > 0) {
    const uploaded = buildFileUrls(req.files);
    const existing = await carService.getCarById(req.params.id, true);
    payload.images = [...(existing.images || []), ...uploaded];
    if (!payload.image) payload.image = uploaded[0];
  }
  const car = await carService.updateCar(req.params.id, payload);
  return new ApiResponse(200, { car }, "Vehicle updated successfully.").send(res);
});

export const deleteCar = asyncHandler(async (req, res) => {
  const hardDelete = req.query.permanent === "true";
  const result = await carService.deleteCar(req.params.id, hardDelete);
  return new ApiResponse(
    200,
    result,
    hardDelete ? "Vehicle permanently deleted." : "Vehicle deactivated successfully."
  ).send(res);
});

export const uploadImages = asyncHandler(async (req, res) => {
  if (!req.files || req.files.length === 0) {
    throw ApiError.badRequest("Please upload at least one image file.");
  }
  const urls = buildFileUrls(req.files);
  const car = await carService.addImages(req.params.id, urls);
  return new ApiResponse(200, { car, uploadedUrls: urls }, "Images uploaded successfully.").send(res);
});

export const removeImage = asyncHandler(async (req, res) => {
  const { imageUrl } = req.body;
  if (!imageUrl) {
    throw ApiError.badRequest("imageUrl is required.");
  }
  const car = await carService.removeImage(req.params.id, imageUrl);
  return new ApiResponse(200, { car }, "Image removed successfully.").send(res);
});
