import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Car,
  BookOpen,
  Clock,
  CheckCircle2,
  CreditCard,
  Loader2,
  AlertCircle,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import adminService from "../services/adminService";
import {
  formatCurrency,
  formatDate,
  getStatusBadgeClass,
} from "../utils/format";

const AdminDashboard = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await adminService.getDashboard();
      setOverview(data);
    } catch (err) {
      setError(err.message || "Failed to load dashboard statistics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center gap-3 text-slate-400">
        <Loader2 className="animate-spin" size={24} /> Loading admin overview...
      </div>
    );
  }

  const stats = overview?.stats || {};
  const recentBookings = overview?.recentBookings || [];
  const recentPayments = overview?.recentPayments || [];
  const currency = stats.currency || "ETB";

  const cards = [
    {
      label: "Registered Users",
      value: stats.totalUsers ?? 0,
      icon: Users,
      color: "text-sky-700",
    },
    {
      label: "Total Vehicles",
      value: stats.totalCars ?? 0,
      icon: Car,
      color: "text-cyan-400",
    },
    {
      label: "Available Vehicles",
      value: stats.availableCars ?? 0,
      icon: Car,
      color: "text-emerald-400",
    },
    {
      label: "Total Bookings",
      value: stats.totalBookings ?? 0,
      icon: BookOpen,
      color: "text-indigo-400",
    },
    {
      label: "Pending Bookings",
      value: stats.pendingBookings ?? 0,
      icon: Clock,
      color: "text-amber-400",
    },
    {
      label: "Completed Bookings",
      value: stats.completedBookings ?? 0,
      icon: CheckCircle2,
      color: "text-teal-400",
    },
    {
      label: "Verified Revenue",
      value: formatCurrency(stats.totalRevenue || 0, currency),
      icon: CreditCard,
      color: "text-emerald-400",
    },
    {
      label: "Verified Payments",
      value: stats.verifiedPaymentsCount ?? 0,
      icon: CheckCircle2,
      color: "text-purple-400",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">
            Live platform overview from MongoDB and verified Chapa transactions.
          </p>
        </div>
        <button
          onClick={loadOverview}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 px-4 py-2 rounded-xl text-sm transition"
        >
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertCircle size={18} /> {error}
        </div>
      )}

      {overview?.paymentGateway && !overview.paymentGateway.chapaConfigured && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200">
          <strong>Payment Gateway Notice:</strong> Chapa API keys are not
          configured yet in <code>backend/.env</code>. Revenue metrics strictly
          reflect server-verified payments only.
        </div>
      )}

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const CardIcon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5"
            >
              <div className="flex items-center justify-between text-slate-400 text-sm">
                <span>{card.label}</span>
                <CardIcon size={18} className={card.color} />
              </div>
              <p className="text-2xl font-bold mt-2 text-white">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/admin/cars"
          className="rounded-2xl border border-slate-800 bg-slate-900 p-4 hover:border-blue-500/40 transition flex items-center justify-between"
        >
          <div>
            <p className="font-semibold">Manage Fleet</p>
            <p className="text-xs text-slate-400">
              Add, edit, or upload vehicle images
            </p>
          </div>
          <ArrowRight size={18} className="text-sky-700" />
        </Link>
        <Link
          to="/admin/bookings"
          className="rounded-2xl border border-slate-800 bg-slate-900 p-4 hover:border-blue-500/40 transition flex items-center justify-between"
        >
          <div>
            <p className="font-semibold">Manage Bookings</p>
            <p className="text-xs text-slate-400">
              Confirm, activate, complete, or cancel
            </p>
          </div>
          <ArrowRight size={18} className="text-sky-700" />
        </Link>
        <Link
          to="/admin/users"
          className="rounded-2xl border border-slate-800 bg-slate-900 p-4 hover:border-blue-500/40 transition flex items-center justify-between"
        >
          <div>
            <p className="font-semibold">Manage Users</p>
            <p className="text-xs text-slate-400">
              Update roles and account status
            </p>
          </div>
          <ArrowRight size={18} className="text-sky-700" />
        </Link>
      </div>

      {/* Recent Bookings & Payments */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Bookings</h2>
            <Link
              to="/admin/bookings"
              className="text-xs text-sky-700 hover:underline"
            >
              View All
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              No bookings yet.
            </p>
          ) : (
            <div className="space-y-3">
              {recentBookings.map((booking) => (
                <div
                  key={booking._id}
                  className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">
                      {booking.car?.name || "Vehicle"}{" "}
                      <span className="font-mono text-xs text-slate-500">
                        ({booking.bookingCode})
                      </span>
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {booking.user?.fullName || booking.user?.email} •{" "}
                      {formatDate(booking.pickupDate)} →{" "}
                      {formatDate(booking.returnDate)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-sky-700">
                      {formatCurrency(
                        booking.pricing?.totalPrice,
                        booking.pricing?.currency,
                      )}
                    </p>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] ${getStatusBadgeClass(booking.status)}`}
                    >
                      {booking.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Payments</h2>
            <Link
              to="/admin/reports"
              className="text-xs text-sky-700 hover:underline"
            >
              View Reports
            </Link>
          </div>
          {recentPayments.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">
              No payments recorded yet.
            </p>
          ) : (
            <div className="space-y-3">
              {recentPayments.map((payment) => (
                <div
                  key={payment._id}
                  className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-slate-200 truncate">
                      {payment.txRef}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {payment.user?.fullName || payment.user?.email} •{" "}
                      {payment.booking?.bookingCode || "—"}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold text-emerald-400">
                      {formatCurrency(payment.amount, payment.currency)}
                    </p>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] ${getStatusBadgeClass(payment.status)}`}
                    >
                      {payment.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
