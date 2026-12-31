import mongoose from "mongoose";

const carSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Vehicle name is required."],
      trim: true,
      maxlength: [120, "Vehicle name cannot exceed 120 characters."],
    },
    brand: {
      type: String,
      required: [true, "Brand is required."],
      trim: true,
      maxlength: [60, "Brand cannot exceed 60 characters."],
      index: true,
    },
    model: {
      type: String,
      trim: true,
      default: "",
      maxlength: [60, "Model cannot exceed 60 characters."],
    },
    year: {
      type: Number,
      min: [1990, "Year must be 1990 or newer."],
      max: [new Date().getFullYear() + 2, "Year is invalid."],
      default: new Date().getFullYear(),
    },
    category: {
      type: String,
      enum: ["Economy", "Sedan", "SUV", "Luxury", "VIP", "Van", "Pickup"],
      default: "Sedan",
      index: true,
    },
    transmission: {
      type: String,
      enum: ["Automatic", "Manual"],
      default: "Automatic",
    },
    fuelType: {
      type: String,
      enum: ["Petrol", "Diesel", "Hybrid", "Electric"],
      default: "Petrol",
    },
    seats: {
      type: Number,
      min: [1, "Seats must be at least 1."],
      max: [60, "Seats cannot exceed 60."],
      default: 5,
    },
    plateNumber: {
      type: String,
      trim: true,
      uppercase: true,
      sparse: true,
      unique: true,
    },
    description: {
      type: String,
      required: [true, "Description is required."],
      trim: true,
      maxlength: [2000, "Description cannot exceed 2000 characters."],
    },
    place: {
      type: String,
      required: [true, "Location/city is required."],
      trim: true,
      maxlength: [120, "Location cannot exceed 120 characters."],
      index: true,
    },
    pricePerDay: {
      type: Number,
      required: [true, "Daily rental price is required."],
      min: [1, "Daily price must be greater than zero."],
      index: true,
    },
    currency: {
      type: String,
      default: "ETB",
      uppercase: true,
      enum: ["ETB", "USD"],
    },
    images: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      default: "",
    },
    features: {
      type: [String],
      default: [],
    },
    isAvailable: {
      type: Boolean,
      default: true,
      index: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    bookingCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.price = ret.pricePerDay;
        delete ret.__v;
        return ret;
      },
    },
    toObject: { virtuals: true },
  }
);

carSchema.pre("save", function syncPrimaryImage(next) {
  if (!this.image && this.images && this.images.length > 0) {
    this.image = this.images[0];
  } else if (this.image && (!this.images || this.images.length === 0)) {
    this.images = [this.image];
  }
  next();
});

carSchema.index({ name: "text", brand: "text", model: "text", description: "text", place: "text" });
carSchema.index({ isActive: 1, isAvailable: 1, isFeatured: -1, bookingCount: -1 });

const Car = mongoose.model("Car", carSchema);

export default Car;
