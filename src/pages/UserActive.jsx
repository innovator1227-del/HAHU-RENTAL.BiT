import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, CreditCard, CarFront } from "lucide-react";
import bookingService from "../services/bookingService";
import {
  formatCurrency,
  formatDate,
  getStatusBadgeClass,
} from "../utils/format";

const UserActive = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    bookingService
      .getMyBookings({ status: "Pending,Confirmed,Active", limit: 50 })
      .then(({ bookings: data }) => setBookings(data || []))
      .catch((err) => setError(err.message || "Failed to load active rentals."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Active & Upcoming Rentals</h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage your pending, confirmed, and currently active reservations.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
          <Loader2 className="animate-spin" size={20} /> Loading rentals...
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-12 text-center text-slate-400">
          <CarFront size={36} className="mx-auto mb-3 text-slate-600" />
          <p className="text-white font-medium">
            No active or upcoming rentals
          </p>
          <button
            onClick={() => navigate("/cars")}
            className="mt-4 bg-sky-800 hover:bg-sky-900 px-4 py-2 rounded-xl text-sm text-white"
          >
            Browse Vehicles
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookings.map((booking) => (
            <div
              key={booking._id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-400">
                  {booking.bookingCode}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs ${getStatusBadgeClass(booking.status)}`}
                >
                  {booking.status}
                </span>
              </div>
              <h3 className="text-lg font-bold">
                {booking.car?.name || "Vehicle"}
              </h3>
              <p className="text-sm text-slate-400">
                {formatDate(booking.pickupDate)} →{" "}
                {formatDate(booking.returnDate)}
              </p>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <span className="font-bold text-sky-700">
                  {formatCurrency(
                    booking.pricing?.totalPrice,
                    booking.pricing?.currency,
                  )}
                </span>
                {booking.paymentStatus !== "Paid" ? (
                  <button
                    onClick={() =>
                      navigate(`/checkout?bookingId=${booking._id}`, {
                        state: { booking },
                      })
                    }
                    className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    <CreditCard size={14} /> Complete Payment
                  </button>
                ) : (
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs ${getStatusBadgeClass("Paid")}`}
                  >
                    Paid
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserActive;
