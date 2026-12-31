import mongoose from "mongoose";

export const TRANSACTION_STATUSES = [
  "Pending",
  "Success",
  "Failed",
  "Cancelled",
  "Refunded",
];

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: [true, "Booking reference is required."],
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required."],
      index: true,
    },
    provider: {
      type: String,
      enum: ["chapa", "stripe", "telebirr"],
      default: "chapa",
      required: true,
    },
    txRef: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    providerTransactionId: {
      type: String,
      default: "",
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [1, "Payment amount must be greater than zero."],
    },
    currency: {
      type: String,
      default: "ETB",
      uppercase: true,
      required: true,
    },
    status: {
      type: String,
      enum: TRANSACTION_STATUSES,
      default: "Pending",
      index: true,
    },
    checkoutUrl: {
      type: String,
      default: "",
    },
    paymentMethod: {
      type: String,
      default: "",
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    failureReason: {
      type: String,
      default: "",
    },
    webhookReceivedAt: {
      type: Date,
      default: null,
    },
    rawInitResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
      select: false,
    },
    rawVerifyResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
      select: false,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.rawInitResponse;
        delete ret.rawVerifyResponse;
        delete ret.__v;
        return ret;
      },
    },
  }
);

paymentSchema.index({ booking: 1, status: 1 });
paymentSchema.index({ user: 1, createdAt: -1 });
paymentSchema.index({ createdAt: -1 });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
