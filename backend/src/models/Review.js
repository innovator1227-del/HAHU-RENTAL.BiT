import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: true,
      index: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      default: null,
    },
    rating: {
      type: Number,
      required: [true, "Rating is required."],
      min: [1, "Rating must be between 1 and 5."],
      max: [5, "Rating must be between 1 and 5."],
    },
    comment: {
      type: String,
      required: [true, "Review comment is required."],
      trim: true,
      minlength: [5, "Comment must be at least 5 characters."],
      maxlength: [1000, "Comment cannot exceed 1000 characters."],
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

reviewSchema.index({ car: 1, user: 1 }, { unique: true });
reviewSchema.index({ isPublished: 1, createdAt: -1 });

const Review = mongoose.model("Review", reviewSchema);

export default Review;
