import crypto from "crypto";
import Booking from "../models/Booking.js";
import Car from "../models/Car.js";
import Setting from "../models/Setting.js";
import env from "../config/environment.js";
import ApiError from "../utils/ApiError.js";
import { calculateRentalDays, isPastDate, normalizeDateToUTCStart } from "../utils/dateHelper.js";
import notificationService from "./notificationService.js";

const BLOCKING_STATUSES = ["Pending", "Confirmed", "Active"];

const ALLOWED_STATUS_TRANSITIONS = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Active", "Completed", "Cancelled"],
  Active: ["Completed", "Cancelled"],
  Completed: [],
  Cancelled: [],
};

function generateBookingCode() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `HAHU-${datePart}-${rand}`;
}

async function getAddonPrices() {
  const settings = await Setting.findOne({ key: "global" });
  if (settings?.addonPrices) {
    return settings.addonPrices;
  }
  return env.addons;
}

export const bookingService = {
  async checkAvailability(carId, pickupDate, returnDate, excludeBookingId = null) {
    const start = normalizeDateToUTCStart(pickupDate);
    const end = normalizeDateToUTCStart(returnDate);

    if (!start || !end || end <= start) {
      throw ApiError.badRequest("Return date must be after pickup date.");
    }

    const filter = {
      car: carId,
      status: { $in: BLOCKING_STATUSES },
      pickupDate: { $lt: end },
      returnDate: { $gt: start },
    };

    if (excludeBookingId) {
      filter._id = { $ne: excludeBookingId };
    }

    const conflict = await Booking.findOne(filter).select("bookingCode pickupDate returnDate status");
    return {
      available: !conflict,
      conflictingBooking: conflict || null,
    };
  },

  async createBooking(user, payload) {
    const {
      carId,
      pickupDate,
      returnDate,
      pickupLocation,
      returnLocation,
      options = {},
      notes = "",
    } = payload;

    const car = await Car.findOne({ _id: carId, isActive: true });
    if (!car) {
      throw ApiError.notFound("Selected vehicle was not found.");
    }

    if (!car.isAvailable) {
      throw ApiError.conflict("This vehicle is currently unavailable for rental.");
    }

    if (isPastDate(pickupDate)) {
      throw ApiError.badRequest("Pickup date cannot be in the past.");
    }

    const rentalDays = calculateRentalDays(pickupDate, returnDate);
    if (rentalDays < 1) {
      throw ApiError.badRequest("Return date must be at least 1 day after pickup date.");
    }

    if (rentalDays > 180) {
      throw ApiError.badRequest("Maximum rental duration is 180 days per booking.");
    }

    const availability = await this.checkAvailability(car._id, pickupDate, returnDate);
    if (!availability.available) {
      throw ApiError.conflict(
        "This vehicle is already reserved for the selected dates. Please choose different dates."
      );
    }

    // Server-side price calculation (NEVER trust frontend totals)
    const addonPrices = await getAddonPrices();
    const selectedOptions = {
      gps: Boolean(options.gps),
      insurance: Boolean(options.insurance),
      childSeat: Boolean(options.childSeat),
    };

    const dailyRate = Number(car.pricePerDay);
    const basePrice = dailyRate * rentalDays;
    const addonsBreakdown = {
      gps: selectedOptions.gps ? Number(addonPrices.gps) * rentalDays : 0,
      insurance: selectedOptions.insurance ? Number(addonPrices.insurance) * rentalDays : 0,
      childSeat: selectedOptions.childSeat ? Number(addonPrices.childSeat) * rentalDays : 0,
    };
    const addonsPrice =
      addonsBreakdown.gps + addonsBreakdown.insurance + addonsBreakdown.childSeat;
    const totalPrice = basePrice + addonsPrice;

    const booking = await Booking.create({
      bookingCode: generateBookingCode(),
      user: user._id,
      car: car._id,
      pickupDate: normalizeDateToUTCStart(pickupDate),
      returnDate: normalizeDateToUTCStart(returnDate),
      pickupLocation: pickupLocation.trim(),
      returnLocation: returnLocation.trim(),
      rentalDays,
      options: selectedOptions,
      pricing: {
        dailyRate,
        basePrice,
        addonsPrice,
        addonsBreakdown,
        totalPrice,
        currency: car.currency || env.defaultCurrency,
      },
      status: "Pending",
      paymentStatus: "Unpaid",
      notes: notes.trim(),
    });

    await Car.findByIdAndUpdate(car._id, { $inc: { bookingCount: 1 } });

    const populated = await Booking.findById(booking._id)
      .populate("car", "name brand model category place image pricePerDay currency")
      .populate("user", "fullName email phone");

    await notificationService.sendBookingConfirmation({ user, booking: populated, car });

    return populated;
  },

  async listUserBookings(userId, { status, page = 1, limit = 20 } = {}) {
    const filter = { user: userId };
    if (status) {
      const statuses = String(status).split(",").map((s) => s.trim());
      filter.status = { $in: statuses };
    }

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("car", "name brand model category place image pricePerDay currency")
        .populate("latestPayment", "txRef status amount currency provider verifiedAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Booking.countDocuments(filter),
    ]);

    return {
      bookings,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    };
  },

  async listAllBookings({ status, paymentStatus, page = 1, limit = 20 } = {}) {
    const filter = {};
    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      Booking.find(filter)
        .populate("car", "name brand model category place image pricePerDay currency")
        .populate("user", "fullName email phone")
        .populate("latestPayment", "txRef status amount currency provider verifiedAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Booking.countDocuments(filter),
    ]);

    return {
      bookings,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    };
  },

  async getBookingById(bookingId, requestUser) {
    const booking = await Booking.findById(bookingId)
      .populate("car", "name brand model category place image images pricePerDay currency transmission fuelType seats")
      .populate("user", "fullName email phone address")
      .populate("latestPayment", "txRef status amount currency provider checkoutUrl verifiedAt paymentMethod");

    if (!booking) {
      throw ApiError.notFound("Booking not found.");
    }

    const isOwner = booking.user._id.toString() === requestUser._id.toString();
    if (!isOwner && requestUser.role !== "admin") {
      throw ApiError.forbidden("You do not have permission to view this booking.");
    }

    return booking;
  },

  async cancelBooking(bookingId, requestUser, reason = "") {
    const booking = await Booking.findById(bookingId).populate("user", "email fullName");
    if (!booking) {
      throw ApiError.notFound("Booking not found.");
    }

    const isOwner = booking.user._id.toString() === requestUser._id.toString();
    if (!isOwner && requestUser.role !== "admin") {
      throw ApiError.forbidden("You do not have permission to cancel this booking.");
    }

    if (booking.status === "Cancelled") {
      throw ApiError.badRequest("Booking is already cancelled.");
    }

    if (booking.status === "Completed") {
      throw ApiError.badRequest("Completed bookings cannot be cancelled.");
    }

    if (requestUser.role !== "admin") {
      if (booking.status === "Active") {
        throw ApiError.badRequest("Active rentals cannot be self-cancelled. Please contact support.");
      }

      const setting = await Setting.findOne({ key: "global" });
      const policyHours = setting?.cancellationPolicyHours ?? 24;
      const hoursUntilPickup = (new Date(booking.pickupDate).getTime() - Date.now()) / (1000 * 60 * 60);

      if (booking.status === "Confirmed" && hoursUntilPickup < policyHours) {
        throw ApiError.badRequest(
          `Confirmed bookings can only be cancelled at least ${policyHours} hours before pickup.`
        );
      }
    }

    booking.status = "Cancelled";
    booking.cancellationReason = reason.trim() || "Cancelled by user";
    booking.cancelledAt = new Date();
    booking.cancelledBy = requestUser._id;
    await booking.save();

    await notificationService.sendBookingStatusUpdate({ user: booking.user, booking });
    return booking;
  },

  async updateBookingStatus(bookingId, nextStatus, adminUser, reason = "") {
    const booking = await Booking.findById(bookingId)
      .populate("user", "fullName email")
      .populate("car", "name brand");

    if (!booking) {
      throw ApiError.notFound("Booking not found.");
    }

    if (booking.status === nextStatus) {
      return booking;
    }

    const allowedNext = ALLOWED_STATUS_TRANSITIONS[booking.status] || [];
    if (!allowedNext.includes(nextStatus)) {
      throw ApiError.badRequest(
        `Invalid status transition from "${booking.status}" to "${nextStatus}".`
      );
    }

    booking.status = nextStatus;
    if (nextStatus === "Cancelled") {
      booking.cancellationReason = reason.trim() || "Cancelled by administrator";
      booking.cancelledAt = new Date();
      booking.cancelledBy = adminUser._id;
    }

    await booking.save();
    await notificationService.sendBookingStatusUpdate({ user: booking.user, booking });
    return booking;
  },
};

export default bookingService;
