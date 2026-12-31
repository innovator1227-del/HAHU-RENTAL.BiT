import User from "../models/User.js";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import Car from "../models/Car.js";
import ApiError from "../utils/ApiError.js";
import { escapeRegex } from "../utils/sanitize.js";

export const userService = {
  async getProfile(userId) {
    const user = await User.findById(userId).populate("favoriteCars");
    if (!user) throw ApiError.notFound("User not found.");
    return user;
  },

  async updateProfile(userId, payload) {
    const allowed = {};
    if (payload.fullName !== undefined) allowed.fullName = payload.fullName.trim();
    if (payload.phone !== undefined) allowed.phone = payload.phone.trim();
    if (payload.address !== undefined) allowed.address = payload.address.trim();
    if (payload.driverLicenseNumber !== undefined) {
      allowed.driverLicenseNumber = payload.driverLicenseNumber.trim();
    }
    if (payload.notificationPreferences) {
      allowed.notificationPreferences = payload.notificationPreferences;
    }

    const user = await User.findByIdAndUpdate(userId, allowed, {
      new: true,
      runValidators: true,
    });

    if (!user) throw ApiError.notFound("User not found.");
    return user;
  },

  async toggleFavorite(userId, carId) {
    const car = await Car.findById(carId);
    if (!car || !car.isActive) {
      throw ApiError.notFound("Vehicle not found.");
    }

    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound("User not found.");

    const exists = user.favoriteCars.some((id) => id.toString() === carId.toString());
    if (exists) {
      user.favoriteCars = user.favoriteCars.filter((id) => id.toString() !== carId.toString());
    } else {
      user.favoriteCars.push(car._id);
    }
    await user.save();

    return {
      isFavorite: !exists,
      favoriteCars: user.favoriteCars,
    };
  },

  async getFavorites(userId) {
    const user = await User.findById(userId).populate({
      path: "favoriteCars",
      match: { isActive: true },
    });
    if (!user) throw ApiError.notFound("User not found.");
    return user.favoriteCars || [];
  },

  async getUserActivity(userId) {
    const [bookings, payments] = await Promise.all([
      Booking.find({ user: userId })
        .populate("car", "name brand category place image pricePerDay currency")
        .sort({ createdAt: -1 })
        .limit(20),
      Payment.find({ user: userId })
        .populate("booking", "bookingCode status pickupDate returnDate")
        .sort({ createdAt: -1 })
        .limit(20),
    ]);

    const totalSpent = payments
      .filter((p) => p.status === "Success")
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      totalBookings: bookings.length,
      activeBookings: bookings.filter((b) => ["Confirmed", "Active"].includes(b.status)).length,
      completedBookings: bookings.filter((b) => b.status === "Completed").length,
      totalSpent,
      recentBookings: bookings,
      recentPayments: payments,
    };
  },

  async listUsers({ page = 1, limit = 20, search = "", role, isActive }) {
    const filter = {};
    if (role && ["user", "admin"].includes(role)) {
      filter.role = role;
    }
    if (isActive !== undefined && isActive !== "") {
      filter.isActive = isActive === true || isActive === "true";
    }
    if (search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ fullName: rx }, { email: rx }, { phone: rx }];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    return {
      users,
      meta: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit)) || 1,
      },
    };
  },

  async getUserById(userId) {
    const user = await User.findById(userId);
    if (!user) throw ApiError.notFound("User not found.");
    const activity = await this.getUserActivity(userId);
    return { user, activity };
  },

  async updateUserRole(targetUserId, role, actingAdminId) {
    if (targetUserId.toString() === actingAdminId.toString() && role !== "admin") {
      throw ApiError.badRequest("You cannot remove your own administrator role.");
    }

    const user = await User.findByIdAndUpdate(
      targetUserId,
      { role, $inc: { tokenVersion: 1 } },
      { new: true, runValidators: true }
    );
    if (!user) throw ApiError.notFound("User not found.");
    return user;
  },

  async updateUserStatus(targetUserId, isActive, actingAdminId) {
    if (targetUserId.toString() === actingAdminId.toString() && !isActive) {
      throw ApiError.badRequest("You cannot deactivate your own administrator account.");
    }

    const update = { isActive };
    if (!isActive) {
      update.$inc = { tokenVersion: 1 };
    }

    const user = await User.findByIdAndUpdate(targetUserId, update, { new: true });
    if (!user) throw ApiError.notFound("User not found.");
    return user;
  },
};

export default userService;
