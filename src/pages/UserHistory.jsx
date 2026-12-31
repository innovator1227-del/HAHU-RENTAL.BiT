import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, CreditCard, XCircle, CalendarDays } from "lucide-react";
import bookingService from "../services/bookingService";
import {
  formatCurrency,
  formatDate,
  getStatusBadgeClass,
} from "../utils/format";

const UserHistory = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { bookings: data } = await bookingService.getMyBookings({
        limit: 50,
      });
      setBookings(data || []);
    } catch (err) {
      setError(err.message || "Failed to load booking history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );
    if (!confirmed) return;

    setActionLoadingId(bookingId);
    setError("");
    try {
      await bookingService.cancelBooking(bookingId, "Cancelled by customer");
      await loadBookings();
    } catch (err) {
      setError(err.message || "Unable to cancel booking.");
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Booking History</h1>
          <p className="text-sm text-slate-400 mt-1">
            View all your current and previous car rental reservations.
          </p>
        </div>
        <button
          onClick={() => navigate("/booking")}
          className="bg-sky-800 hover:bg-sky-900 px-4 py-2 rounded-xl text-sm font-semibold transition"
        >
          New Booking
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
          <Loader2 className="animate-spin" size={20} /> Loading bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-12 text-center text-slate-400">
          <CalendarDays size={36} className="mx-auto mb-3 text-slate-600" />
          <p className="text-white font-medium">You have no bookings yet</p>
          <button
            onClick={() => navigate("/cars")}
            className="mt-4 bg-sky-800 hover:bg-sky-900 px-4 py-2 rounded-xl text-sm text-white"
          >
            Explore Vehicles
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-slate-400">
                    {booking.bookingCode}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs ${getStatusBadgeClass(booking.status)}`}
                  >
                    {booking.status}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs ${getStatusBadgeClass(booking.paymentStatus)}`}
                  >
                    Payment: {booking.paymentStatus}
                  </span>
                </div>
                <h3 className="text-lg font-bold">
                  {booking.car?.name || "Vehicle"}
                </h3>
                <p className="text-sm text-slate-400">
                  {formatDate(booking.pickupDate)} →{" "}
                  {formatDate(booking.returnDate)} ({booking.rentalDays} day
                  {booking.rentalDays > 1 ? "s" : ""})
                </p>
                <p className="text-xs text-slate-500">
                  Pickup: {booking.pickupLocation} • Return:{" "}
                  {booking.returnLocation}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="text-left lg:text-right mr-2">
                  <p className="text-xs text-slate-400">Total Price</p>
                  <p className="text-lg font-bold text-sky-700">
                    {formatCurrency(
                      booking.pricing?.totalPrice,
                      booking.pricing?.currency,
                    )}
                  </p>
                </div>

                {booking.paymentStatus !== "Paid" &&
                  booking.status !== "Cancelled" && (
                    <button
                      onClick={() =>
                        navigate(`/checkout?bookingId=${booking._id}`, {
                          state: { booking },
                        })
                      }
                      className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-xl text-sm font-semibold transition"
                    >
                      <CreditCard size={15} /> Pay Now
                    </button>
                  )}

                {["Pending", "Confirmed"].includes(booking.status) && (
                  <button
                    disabled={actionLoadingId === booking._id}
                    onClick={() => handleCancel(booking._id)}
                    className="flex items-center justify-center gap-1.5 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-200 px-4 py-2 rounded-xl text-sm transition disabled:opacity-60"
                  >
                    <XCircle size={15} />
                    {actionLoadingId === booking._id
                      ? "Cancelling..."
                      : "Cancel"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserHistory;
