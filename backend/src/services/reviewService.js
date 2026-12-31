import Review from "../models/Review.js";
import Car from "../models/Car.js";
import Booking from "../models/Booking.js";
import ApiError from "../utils/ApiError.js";

async function recalculateCarRating(carId) {
  const stats = await Review.aggregate([
    { $match: { car: carId, isPublished: true } },
    {
      $group: {
        _id: "$car",
        averageRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  await Car.findByIdAndUpdate(carId, {
    averageRating: stats[0] ? Number(stats[0].averageRating.toFixed(1)) : 0,
    reviewCount: stats[0]?.reviewCount || 0,
  });
}

export const reviewService = {
  async createOrUpdateReview(userId, { carId, bookingId, rating, comment }) {
    const car = await Car.findById(carId);
    if (!car || !car.isActive) {
      throw ApiError.notFound("Vehicle not found.");
    }

    if (bookingId) {
      const booking = await Booking.findOne({ _id: bookingId, user: userId, car: carId });
      if (!booking) {
        throw ApiError.badRequest("Invalid booking reference for this review.");
      }
    }

    const review = await Review.findOneAndUpdate(
      { car: carId, user: userId },
      {
        rating: Number(rating),
        comment: comment.trim(),
        booking: bookingId || null,
        isPublished: true,
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).populate("user", "fullName");

    await recalculateCarRating(car._id);
    return review;
  },

  async getCarReviews(carId) {
    return Review.find({ car: carId, isPublished: true })
      .populate("user", "fullName")
      .sort({ createdAt: -1 });
  },

  async getRecentReviews(limit = 6) {
    return Review.find({ isPublished: true })
      .populate("user", "fullName")
      .populate("car", "name brand category")
      .sort({ rating: -1, createdAt: -1 })
      .limit(limit);
  },

  async deleteReview(reviewId, requestUser) {
    const review = await Review.findById(reviewId);
    if (!review) {
      throw ApiError.notFound("Review not found.");
    }

    const isOwner = review.user.toString() === requestUser._id.toString();
    if (!isOwner && requestUser.role !== "admin") {
      throw ApiError.forbidden("You do not have permission to delete this review.");
    }

    const carId = review.car;
    await Review.findByIdAndDelete(reviewId);
    await recalculateCarRating(carId);
    return { deleted: true };
  },
};

export default reviewService;
