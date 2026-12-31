import User from "../models/User.js";
import Car from "../models/Car.js";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import Review from "../models/Review.js";
import Setting from "../models/Setting.js";
import paymentConfig from "../config/payment.js";

export const adminService = {
  async getPublicStats() {
    const [
      totalCars,
      availableCars,
      totalCustomers,
      completedBookings,
      categories,
      brands,
      places,
      reviewStats,
    ] = await Promise.all([
      Car.countDocuments({ isActive: true }),
      Car.countDocuments({ isActive: true, isAvailable: true }),
      User.countDocuments({ role: "user", isActive: true }),
      Booking.countDocuments({ status: "Completed" }),
      Car.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: "$category", count: { $sum: 1 }, minPrice: { $min: "$pricePerDay" } } },
        { $sort: { count: -1 } },
      ]),
      Car.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: "$brand", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      Car.distinct("place", { isActive: true }),
      Review.aggregate([
        { $match: { isPublished: true } },
        {
          $group: {
            _id: null,
            avgRating: { $avg: "$rating" },
            totalReviews: { $sum: 1 },
          },
        },
      ]),
    ]);

    return {
      totalCars,
      availableCars,
      totalCustomers,
      completedBookings,
      locationsCount: places.filter(Boolean).length,
      locations: places.filter(Boolean).sort(),
      categories: categories.map((c) => ({
        name: c._id,
        count: c.count,
        minPrice: c.minPrice,
      })),
      brands: brands.map((b) => ({ name: b._id, count: b.count })),
      averageRating: reviewStats[0] ? Number(reviewStats[0].avgRating.toFixed(1)) : 0,
      totalReviews: reviewStats[0]?.totalReviews || 0,
      currency: paymentConfig.currency,
    };
  },

  async getDashboardOverview() {
    const [
      totalUsers,
      totalCars,
      availableCars,
      totalBookings,
      pendingBookings,
      confirmedBookings,
      activeBookings,
      completedBookings,
      cancelledBookings,
      revenueAgg,
      recentBookings,
      recentPayments,
      monthlyRevenue,
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),
      Car.countDocuments({ isActive: true }),
      Car.countDocuments({ isActive: true, isAvailable: true }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: "Pending" }),
      Booking.countDocuments({ status: "Confirmed" }),
      Booking.countDocuments({ status: "Active" }),
      Booking.countDocuments({ status: "Completed" }),
      Booking.countDocuments({ status: "Cancelled" }),
      Payment.aggregate([
        { $match: { status: "Success" } },
        {
          $group: {
            _id: "$currency",
            totalRevenue: { $sum: "$amount" },
            verifiedPaymentsCount: { $sum: 1 },
          },
        },
      ]),
      Booking.find()
        .populate("user", "fullName email")
        .populate("car", "name brand place image")
        .sort({ createdAt: -1 })
        .limit(8),
      Payment.find()
        .populate("user", "fullName email")
        .populate("booking", "bookingCode status")
        .sort({ createdAt: -1 })
        .limit(8),
      Payment.aggregate([
        { $match: { status: "Success" } },
        {
          $group: {
            _id: {
              year: { $year: "$verifiedAt" },
              month: { $month: "$verifiedAt" },
            },
            revenue: { $sum: "$amount" },
            transactions: { $sum: 1 },
          },
        },
        { $sort: { "_id.year": -1, "_id.month": -1 } },
        { $limit: 12 },
      ]),
    ]);

    const primaryRevenue = revenueAgg.find((r) => r._id === paymentConfig.currency) ||
      revenueAgg[0] || { totalRevenue: 0, verifiedPaymentsCount: 0 };

    return {
      stats: {
        totalUsers,
        totalCars,
        availableCars,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        activeBookings,
        completedBookings,
        cancelledBookings,
        totalRevenue: primaryRevenue.totalRevenue,
        verifiedPaymentsCount: primaryRevenue.verifiedPaymentsCount,
        currency: paymentConfig.currency,
        revenueByCurrency: revenueAgg,
      },
      paymentGateway: {
        provider: paymentConfig.defaultProvider,
        chapaConfigured: paymentConfig.chapa.isConfigured(),
        webhookConfigured: paymentConfig.chapa.isWebhookConfigured(),
      },
      recentBookings,
      recentPayments,
      monthlyRevenue: monthlyRevenue.reverse(),
    };
  },

  async getSettings() {
    let settings = await Setting.findOne({ key: "global" });
    if (!settings) {
      settings = await Setting.create({ key: "global" });
    }
    return settings;
  },

  async updateSettings(payload) {
    const allowed = {};
    for (const field of [
      "companyName",
      "supportEmail",
      "supportPhone",
      "headquarters",
      "defaultCurrency",
      "addonPrices",
      "cancellationPolicyHours",
      "maintenanceMode",
    ]) {
      if (payload[field] !== undefined) {
        allowed[field] = payload[field];
      }
    }

    const settings = await Setting.findOneAndUpdate(
      { key: "global" },
      { $set: allowed },
      { new: true, upsert: true, runValidators: true }
    );
    return settings;
  },
};

export default adminService;
