import crypto from "crypto";
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import ApiError from "../utils/ApiError.js";
import paymentConfig from "../config/payment.js";
import { getPaymentGateway, listSupportedGateways } from "./gateways/gatewayFactory.js";
import notificationService from "./notificationService.js";

function generateTxRef(bookingCode) {
  const random = crypto.randomBytes(5).toString("hex").toUpperCase();
  return `TX-${bookingCode.replace(/[^A-Z0-9]/gi, "")}-${random}`;
}

export const paymentService = {
  getProviders() {
    return listSupportedGateways();
  },

  async initiatePayment(user, { bookingId, provider = paymentConfig.defaultProvider }) {
    const booking = await Booking.findById(bookingId).populate("car", "name brand");
    if (!booking) {
      throw ApiError.notFound("Booking not found.");
    }

    if (booking.user.toString() !== user._id.toString() && user.role !== "admin") {
      throw ApiError.forbidden("You cannot initiate payment for another user's booking.");
    }

    if (booking.status === "Cancelled") {
      throw ApiError.badRequest("Cannot pay for a cancelled booking.");
    }

    if (booking.paymentStatus === "Paid") {
      throw ApiError.conflict("This booking has already been paid.");
    }

    const existingSuccess = await Payment.findOne({
      booking: booking._id,
      status: "Success",
    });
    if (existingSuccess) {
      throw ApiError.conflict("A verified payment already exists for this booking.");
    }

    // Check for an active recent pending payment with a checkout URL to prevent duplicate charges
    const existingPending = await Payment.findOne({
      booking: booking._id,
      provider,
      status: "Pending",
      checkoutUrl: { $ne: "" },
      createdAt: { $gte: new Date(Date.now() - 15 * 60 * 1000) },
    }).sort({ createdAt: -1 });

    if (existingPending) {
      return {
        payment: existingPending,
        checkoutUrl: existingPending.checkoutUrl,
        reused: true,
      };
    }

    const gateway = getPaymentGateway(provider);
    const txRef = generateTxRef(booking.bookingCode);

    const initResult = await gateway.initializeTransaction({
      amount: booking.pricing.totalPrice,
      currency: booking.pricing.currency || paymentConfig.currency,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      txRef,
      bookingCode: booking.bookingCode,
      carName: booking.car?.name || "Rental Vehicle",
    });

    const payment = await Payment.create({
      booking: booking._id,
      user: booking.user,
      provider: gateway.name,
      txRef,
      providerTransactionId: initResult.providerTransactionId,
      amount: booking.pricing.totalPrice,
      currency: booking.pricing.currency || paymentConfig.currency,
      status: "Pending",
      checkoutUrl: initResult.checkoutUrl,
      rawInitResponse: initResult.raw,
      metadata: {
        bookingCode: booking.bookingCode,
        carName: booking.car?.name || "",
      },
    });

    booking.paymentStatus = "Pending";
    booking.latestPayment = payment._id;
    await booking.save();

    return {
      payment,
      checkoutUrl: initResult.checkoutUrl,
      reused: false,
    };
  },

  async verifyPayment(txRef, requestUser = null) {
    const payment = await Payment.findOne({ txRef })
      .populate("booking")
      .populate("user", "fullName email");

    if (!payment) {
      throw ApiError.notFound("Payment record not found.");
    }

    if (requestUser && requestUser.role !== "admin") {
      if (payment.user._id.toString() !== requestUser._id.toString()) {
        throw ApiError.forbidden("You cannot access another user's payment.");
      }
    }

    // Idempotency guard: already verified successfully
    if (payment.status === "Success") {
      return {
        payment,
        booking: payment.booking,
        alreadyVerified: true,
      };
    }

    const gateway = getPaymentGateway(payment.provider);
    const verification = await gateway.verifyTransaction(txRef);

    payment.rawVerifyResponse = verification.raw;
    if (verification.providerTransactionId) {
      payment.providerTransactionId = verification.providerTransactionId;
    }
    if (verification.paymentMethod) {
      payment.paymentMethod = verification.paymentMethod;
    }

    const booking = await Booking.findById(payment.booking._id || payment.booking);

    if (verification.verified) {
      // Ensure verified amount matches expected server-calculated booking total
      if (verification.amount + 0.01 < payment.amount) {
        payment.status = "Failed";
        payment.failureReason = `Amount mismatch: expected ${payment.amount}, received ${verification.amount}`;
        await payment.save();

        if (booking) {
          booking.paymentStatus = "Failed";
          await booking.save();
        }
        throw ApiError.badRequest("Verified payment amount does not match booking total.");
      }

      payment.status = "Success";
      payment.verifiedAt = new Date();
      payment.failureReason = "";
      await payment.save();

      if (booking) {
        booking.paymentStatus = "Paid";
        if (booking.status === "Pending") {
          booking.status = "Confirmed";
        }
        booking.latestPayment = payment._id;
        await booking.save();
        await notificationService.sendPaymentReceipt({
          user: payment.user,
          booking,
          payment,
        });
      }
    } else if (verification.status === "Failed" || verification.status === "Cancelled") {
      payment.status = verification.status;
      payment.failureReason = verification.message || `Payment ${verification.status.toLowerCase()}.`;
      await payment.save();

      if (booking && booking.paymentStatus !== "Paid") {
        booking.paymentStatus = "Failed";
        await booking.save();
      }
    } else {
      await payment.save();
    }

    return {
      payment,
      booking,
      alreadyVerified: false,
      gatewayMessage: verification.message || "",
    };
  },

  async handleChapaWebhook(rawBody, headers, parsedBody = {}) {
    const gateway = getPaymentGateway("chapa");
    const validSignature = gateway.verifyWebhookSignature(rawBody, headers);
    if (!validSignature) {
      throw ApiError.unauthorized("Invalid Chapa webhook signature.", "INVALID_WEBHOOK_SIGNATURE");
    }

    const txRef = parsedBody.tx_ref || parsedBody.data?.tx_ref;
    if (!txRef) {
      throw ApiError.badRequest("Webhook payload is missing tx_ref.");
    }

    const payment = await Payment.findOne({ txRef });
    if (!payment) {
      return { handled: false, reason: "Payment record not found" };
    }

    payment.webhookReceivedAt = new Date();
    await payment.save();

    // Always re-verify with Chapa's verify API before marking as paid
    const result = await this.verifyPayment(txRef);
    return {
      handled: true,
      txRef,
      status: result.payment.status,
      alreadyVerified: result.alreadyVerified,
    };
  },

  async listUserPayments(userId, { page = 1, limit = 20 } = {}) {
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [payments, total] = await Promise.all([
      Payment.find({ user: userId })
        .populate({
          path: "booking",
          select: "bookingCode status paymentStatus pickupDate returnDate car",
          populate: { path: "car", select: "name brand image" },
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Payment.countDocuments({ user: userId }),
    ]);

    return {
      payments,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    };
  },

  async listAllPayments({ status, page = 1, limit = 20 } = {}) {
    const filter = {};
    if (status) filter.status = status;

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
    const skip = (pageNum - 1) * limitNum;

    const [payments, total] = await Promise.all([
      Payment.find(filter)
        .populate("user", "fullName email")
        .populate({
          path: "booking",
          select: "bookingCode status paymentStatus pickupDate returnDate car",
          populate: { path: "car", select: "name brand" },
        })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNum),
      Payment.countDocuments(filter),
    ]);

    return {
      payments,
      meta: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    };
  },
};

export default paymentService;
