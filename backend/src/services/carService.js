import Car from "../models/Car.js";
import Booking from "../models/Booking.js";
import ApiError from "../utils/ApiError.js";
import { escapeRegex } from "../utils/sanitize.js";
import { normalizeDateToUTCStart } from "../utils/dateHelper.js";

function normalizeCarPayload(payload) {
  const normalized = { ...payload };
  if (normalized.price !== undefined && normalized.pricePerDay === undefined) {
    normalized.pricePerDay = Number(normalized.price);
  }
  delete normalized.price;

  if (typeof normalized.features === "string") {
    normalized.features = normalized.features
      .split(",")
      .map((f) => f.trim())
      .filter(Boolean);
  }

  return normalized;
}

export const carService = {
  async listCars(query = {}, includeInactive = false) {
    const {
      search = "",
      brand,
      category,
      place,
      transmission,
      fuelType,
      seats,
      minPrice,
      maxPrice,
      available,
      featured,
      sort = "newest",
      page = 1,
      limit = 20,
      pickupDate,
      returnDate,
    } = query;

    const filter = {};
    if (!includeInactive) {
      filter.isActive = true;
    }

    if (search && search.trim()) {
      const rx = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [
        { name: rx },
        { brand: rx },
        { model: rx },
        { description: rx },
        { place: rx },
        { category: rx },
      ];
    }

    if (brand && brand.trim()) {
      filter.brand = new RegExp(`^${escapeRegex(brand.trim())}$`, "i");
    }
    if (category && category.trim()) {
      filter.category = category.trim();
    }
    if (place && place.trim()) {
      filter.place = new RegExp(escapeRegex(place.trim()), "i");
    }
    if (transmission && transmission.trim()) {
      filter.transmission = transmission.trim();
    }
    if (fuelType && fuelType.trim()) {
      filter.fuelType = fuelType.trim();
    }
    if (seats) {
      filter.seats = { $gte: Number(seats) };
    }
    if (minPrice !== undefined && minPrice !== "") {
      filter.pricePerDay = { ...filter.pricePerDay, $gte: Number(minPrice) };
    }
    if (maxPrice !== undefined && maxPrice !== "") {
      filter.pricePerDay = { ...filter.pricePerDay, $lte: Number(maxPrice) };
    }
    if (available === "true" || available === true) {
      filter.isAvailable = true;
    } else if (available === "false" || available === false) {
      filter.isAvailable = false;
    }
    if (featured === "true" || featured === true) {
      filter.isFeatured = true;
    }

    if (pickupDate && returnDate) {
      const start = normalizeDateToUTCStart(pickupDate);
      const end = normalizeDateToUTCStart(returnDate);
      if (start && end && end > start) {
        const overlapping = await Booking.find({
          status: { $in: ["Pending", "Confirmed", "Active"] },
          pickupDate: { $lt: end },
          returnDate: { $gt: start },
        }).distinct("car");

        if (overlapping.length > 0) {
          filter._id = { $nin: overlapping };
        }
      }
    }

    const sortMap = {
      newest: { createdAt: -1 },
      price_asc: { pricePerDay: 1 },
      price_desc: { pricePerDay: -1 },
      popular: { bookingCount: -1, averageRating: -1, createdAt: -1 },
      rating: { averageRating: -1, reviewCount: -1 },
    };
    const sortSpec = sortMap[sort] || sortMap.newest;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [cars, total] = await Promise.all([
      Car.find(filter).sort(sortSpec).skip(skip).limit(limitNum),
      Car.countDocuments(filter),
    ]);

    return {
      cars,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    };
  },

  async getFeaturedAndPopular(limit = 6) {
    const [featured, popular] = await Promise.all([
      Car.find({ isActive: true, isAvailable: true, isFeatured: true })
        .sort({ bookingCount: -1, createdAt: -1 })
        .limit(limit),
      Car.find({ isActive: true, isAvailable: true })
        .sort({ bookingCount: -1, averageRating: -1, createdAt: -1 })
        .limit(limit),
    ]);
    return { featured, popular };
  },

  async getFilterMetadata() {
    const [brands, categories, places] = await Promise.all([
      Car.distinct("brand", { isActive: true }),
      Car.distinct("category", { isActive: true }),
      Car.distinct("place", { isActive: true }),
    ]);

    return {
      brands: brands.filter(Boolean).sort(),
      categories: categories.filter(Boolean).sort(),
      places: places.filter(Boolean).sort(),
    };
  },

  async getCarById(carId, includeInactive = false) {
    const filter = { _id: carId };
    if (!includeInactive) {
      filter.isActive = true;
    }
    const car = await Car.findOne(filter);
    if (!car) {
      throw ApiError.notFound("Vehicle not found.");
    }
    return car;
  },

  async createCar(payload, adminId) {
    const normalized = normalizeCarPayload(payload);
    if (!normalized.pricePerDay || normalized.pricePerDay <= 0) {
      throw ApiError.badRequest("Daily rental price must be greater than zero.");
    }
    normalized.createdBy = adminId;
    const car = await Car.create(normalized);
    return car;
  },

  async updateCar(carId, payload) {
    const car = await Car.findById(carId);
    if (!car) {
      throw ApiError.notFound("Vehicle not found.");
    }

    const normalized = normalizeCarPayload(payload);
    Object.assign(car, normalized);
    if (normalized.images && normalized.images.length > 0 && !normalized.image) {
      car.image = normalized.images[0];
    }
    await car.save();
    return car;
  },

  async deleteCar(carId, hardDelete = false) {
    const car = await Car.findById(carId);
    if (!car) {
      throw ApiError.notFound("Vehicle not found.");
    }

    const activeBookingCount = await Booking.countDocuments({
      car: carId,
      status: { $in: ["Pending", "Confirmed", "Active"] },
    });

    if (activeBookingCount > 0) {
      throw ApiError.conflict(
        "Cannot delete or deactivate a vehicle with active or pending bookings."
      );
    }

    if (hardDelete) {
      await Car.findByIdAndDelete(carId);
      return { deleted: true, id: carId };
    }

    car.isActive = false;
    car.isAvailable = false;
    await car.save();
    return { deactivated: true, car };
  },

  async addImages(carId, imageUrls) {
    const car = await Car.findById(carId);
    if (!car) {
      throw ApiError.notFound("Vehicle not found.");
    }

    car.images = [...car.images, ...imageUrls];
    if (!car.image && car.images.length > 0) {
      car.image = car.images[0];
    }
    await car.save();
    return car;
  },

  async removeImage(carId, imageUrl) {
    const car = await Car.findById(carId);
    if (!car) {
      throw ApiError.notFound("Vehicle not found.");
    }

    car.images = car.images.filter((url) => url !== imageUrl);
    if (car.image === imageUrl) {
      car.image = car.images[0] || "";
    }
    await car.save();
    return car;
  },
};

export default carService;
