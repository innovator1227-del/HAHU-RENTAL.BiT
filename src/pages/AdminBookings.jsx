import { useState, useEffect, useCallback } from "react";
import { Loader2, AlertCircle, RefreshCw } from "lucide-react";
import bookingService from "../services/bookingService";
import {
  formatCurrency,
  formatDate,
  getStatusBadgeClass,
} from "../utils/format";

const BOOKING_STATUSES = [
  "Pending",
  "Confirmed",
  "Active",
  "Completed",
  "Cancelled",
];

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { bookings: data } = await bookingService.getAllBookings({
        status: statusFilter || undefined,
        limit: 100,
      });
      setBookings(data || []);
    } catch (err) {
      setError(err.message || "Failed to load bookings.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleStatusChange = async (bookingId, nextStatus) => {
    setUpdatingId(bookingId);
    setError("");
    try {
      await bookingService.updateBookingStatus(bookingId, nextStatus);
      await loadBookings();
    } catch (err) {
      setError(err.message || "Unable to update booking status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Bookings Management</h1>
          <p className="text-sm text-slate-400 mt-1">
            Review reservations and update lifecycle statuses.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            onClick={loadBookings}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-xl text-sm"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200">
          <AlertCircle size={17} /> {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
          <Loader2 className="animate-spin" size={20} /> Loading bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-12 text-center text-slate-400">
          No bookings found.
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950/60 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Vehicle</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {bookings.map((booking) => (
                  <tr key={booking._id} className="hover:bg-slate-800/30">
                    <td className="px-4 py-3 font-mono text-xs">
                      {booking.bookingCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">
                        {booking.user?.fullName || "—"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {booking.user?.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">{booking.car?.name || "—"}</td>
                    <td className="px-4 py-3 text-xs text-slate-300">
                      {formatDate(booking.pickupDate)} →{" "}
                      {formatDate(booking.returnDate)}
                      <span className="block text-slate-500">
                        {booking.rentalDays} days
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-sky-700">
                      {formatCurrency(
                        booking.pricing?.totalPrice,
                        booking.pricing?.currency,
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs ${getStatusBadgeClass(booking.paymentStatus)}`}
                      >
                        {booking.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs ${getStatusBadgeClass(booking.status)}`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        disabled={
                          updatingId === booking._id ||
                          ["Completed", "Cancelled"].includes(booking.status)
                        }
                        value={booking.status}
                        onChange={(e) =>
                          handleStatusChange(booking._id, e.target.value)
                        }
                        className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs disabled:opacity-50"
                      >
                        {BOOKING_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
