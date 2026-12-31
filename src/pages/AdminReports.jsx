import { useState, useEffect } from "react";
import { Loader2, CreditCard, BarChart3, AlertCircle } from "lucide-react";
import adminService from "../services/adminService";
import paymentService from "../services/paymentService";
import {
  formatCurrency,
  formatDate,
  getStatusBadgeClass,
} from "../utils/format";

const AdminReports = () => {
  const [overview, setOverview] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      adminService.getDashboard(),
      paymentService.getAllPayments({ limit: 100 }),
    ])
      .then(([dash, payRes]) => {
        setOverview(dash);
        setPayments(payRes.payments || []);
      })
      .catch((err) => setError(err.message || "Failed to load reports."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
        <Loader2 className="animate-spin" size={20} /> Loading reports &
        payments...
      </div>
    );
  }

  const stats = overview?.stats || {};
  const monthlyRevenue = overview?.monthlyRevenue || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Reports & Payment Monitoring</h1>
        <p className="text-sm text-slate-400 mt-1">
          Revenue analytics based strictly on server-verified payments.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200">
          <AlertCircle size={17} /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-sm text-slate-400">
            <span>Total Verified Revenue</span>
            <CreditCard size={18} className="text-emerald-400" />
          </div>
          <p className="text-2xl font-bold mt-2 text-emerald-400">
            {formatCurrency(stats.totalRevenue || 0, stats.currency)}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-sm text-slate-400">
            <span>Verified Transactions</span>
            <BarChart3 size={18} className="text-sky-700" />
          </div>
          <p className="text-2xl font-bold mt-2">
            {stats.verifiedPaymentsCount ?? 0}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-sm text-slate-400">
            <span>Chapa Gateway Status</span>
            <CreditCard size={18} className="text-cyan-400" />
          </div>
          <p className="text-lg font-bold mt-2">
            {overview?.paymentGateway?.chapaConfigured
              ? "Configured"
              : "Not Configured"}
          </p>
        </div>
      </div>

      {monthlyRevenue.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h2 className="text-lg font-semibold mb-4">
            Monthly Verified Revenue
          </h2>
          <div className="space-y-3">
            {monthlyRevenue.map((item) => {
              const max = Math.max(...monthlyRevenue.map((m) => m.revenue), 1);
              const pct = Math.round((item.revenue / max) * 100);
              return (
                <div
                  key={`${item._id.year}-${item._id.month}`}
                  className="space-y-1"
                >
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>
                      {item._id.year}-{String(item._id.month).padStart(2, "0")}{" "}
                      ({item.transactions} tx)
                    </span>
                    <span className="font-semibold text-emerald-400">
                      {formatCurrency(item.revenue, stats.currency)}
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-linear-to-r from-blue-500 to-emerald-400 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold">
            All Payment Transactions ({payments.length})
          </h2>
        </div>
        {payments.length === 0 ? (
          <p className="p-10 text-center text-sm text-slate-400">
            No payments recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950/60 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Transaction Ref</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Booking</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Verified</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-800/30">
                    <td className="px-4 py-3 font-mono text-xs">{p.txRef}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{p.user?.fullName || "—"}</p>
                      <p className="text-xs text-slate-400">{p.user?.email}</p>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {p.booking?.bookingCode || "—"}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {formatCurrency(p.amount, p.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs ${getStatusBadgeClass(p.status)}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs">
                      {p.verifiedAt ? formatDate(p.verifiedAt) : "Not verified"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReports;
