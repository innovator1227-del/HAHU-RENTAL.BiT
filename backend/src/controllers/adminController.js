import adminService from "../services/adminService.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getPublicStats = asyncHandler(async (_req, res) => {
  const stats = await adminService.getPublicStats();
  return new ApiResponse(200, stats, "Public platform statistics retrieved.").send(res);
});

export const getDashboardOverview = asyncHandler(async (_req, res) => {
  const overview = await adminService.getDashboardOverview();
  return new ApiResponse(200, overview, "Admin dashboard overview retrieved.").send(res);
});

export const getSettings = asyncHandler(async (_req, res) => {
  const settings = await adminService.getSettings();
  return new ApiResponse(200, { settings }, "Platform settings retrieved.").send(res);
});

export const getPublicSettings = asyncHandler(async (_req, res) => {
  const settings = await adminService.getSettings();
  return new ApiResponse(
    200,
    {
      companyName: settings.companyName,
      supportEmail: settings.supportEmail,
      supportPhone: settings.supportPhone,
      headquarters: settings.headquarters,
      defaultCurrency: settings.defaultCurrency,
      addonPrices: settings.addonPrices,
      cancellationPolicyHours: settings.cancellationPolicyHours,
    },
    "Public settings retrieved."
  ).send(res);
});

export const updateSettings = asyncHandler(async (req, res) => {
  const settings = await adminService.updateSettings(req.body);
  return new ApiResponse(200, { settings }, "Platform settings updated successfully.").send(res);
});
