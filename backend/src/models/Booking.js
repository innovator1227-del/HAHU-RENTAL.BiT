import mongoose from "mongoose";

export const BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Active",
  "Completed",
  "Cancelled",
];

export const PAYMENT_STATUSES = [
  "Unpaid",
  "Pending",
  "Paid",
  "Failed",
  "Refunded",
];

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      unique: true,
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required."],
      index: true,
    },
    car: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Car",
      required: [true, "Car reference is required."],
      index: true,
    },
    pickupDate: {
      type: Date,
      required: [true, "Pickup date is required."],
      index: true,
    },
    returnDate: {
      type: Date,
      required: [true, "Return date is required."],
      index: true,
    },
    pickupLocation: {
      type: String,
      required: [true, "Pickup location is required."],
      trim: true,
      maxlength: [200, "Pickup location is too long."],
    },
    returnLocation: {
      type: String,
      required: [true, "Return location is required."],
      trim: true,
      maxlength: [200, "Return location is too long."],
    },
    rentalDays: {
      type: Number,
      required: true,
      min: [1, "Rental duration must be at least 1 day."],
    },
    options: {
      gps: { type: Boolean, default: false },
      insurance: { type: Boolean, default: false },
      childSeat: { type: Boolean, default: false },
    },
    pricing: {
      dailyRate: { type: Number, required: true, min: 0 },
      basePrice: { type: Number, required: true, min: 0 },
      addonsPrice: { type: Number, required: true, min: 0 },
      addonsBreakdown: {
        gps: { type: Number, default: 0 },
        insurance: { type: Number, default: 0 },
        childSeat: { type: Number, default: 0 },
      },
      totalPrice: { type: Number, required: true, min: 0 },
      currency: { type: String, default: "ETB", uppercase: true },
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: "Pending",
      index: true,
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: "Unpaid",
      index: true,
    },
    latestPayment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
      default: null,
    },
    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: [1000, "Notes cannot exceed 1000 characters."],
    },
    cancellationReason: {
      type: String,
      trim: true,
      default: "",
      maxlength: [500, "Cancellation reason is too long."],
    },
    cancelledAt: {
      type: Date,
      default: null,
    },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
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

bookingSchema.index({ car: 1, status: 1, pickupDate: 1, returnDate: 1 });
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ createdAt: -1 });

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
