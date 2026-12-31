import env from "../config/environment.js";

export const notificationService = {
  async sendBookingConfirmation({ user, booking, car }) {
    if (!env.isTest) {
      console.log(
        `[NOTIFY] Booking ${booking.bookingCode} (${booking.status}) for ${user.email} - Vehicle: ${car.name}`
      );
    }
  },

  async sendPaymentReceipt({ user, booking, payment }) {
    if (!env.isTest) {
      console.log(
        `[NOTIFY] Payment ${payment.txRef} verified (${payment.status}) for ${user.email} - Amount: ${payment.amount} ${payment.currency} (Booking: ${booking.bookingCode})`
      );
    }
  },

  async sendBookingStatusUpdate({ user, booking }) {
    if (!env.isTest) {
      console.log(
        `[NOTIFY] Booking ${booking.bookingCode} updated to ${booking.status} for ${user?.email || "user"}`
      );
    }
  },
};

export default notificationService;
