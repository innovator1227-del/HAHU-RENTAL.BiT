import { useState, useEffect } from "react";
import { Loader2, Wallet, CreditCard } from "lucide-react";
import paymentService from "../services/paymentService";
import {
  formatCurrency,
  formatDate,
  getStatusBadgeClass,
} from "../utils/format";

const UserWallet = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    paymentService
      .getMyPayments({ limit: 50 })
      .then(({ payments: data }) => setPayments(data || []))
      .catch((err) =>
        setError(err.message || "Failed to load payment history."),
      )
      .finally(() => setLoading(false));
  }, []);

  const totalPaid = payments
    .filter((p) => p.status === "Success")
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Payments & Transactions</h1>
        <p className="text-sm text-slate-400 mt-1">
          All your verified Chapa transactions and receipts.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-sm">
            <span>Total Verified Payments</span>
            <Wallet size={18} className="text-emerald-400" />
          </div>
          <p className="text-2xl font-bold mt-2 text-emerald-400">
            {formatCurrency(totalPaid)}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-sm">
            <span>Transactions</span>
            <CreditCard size={18} className="text-sky-700" />
          </div>
          <p className="text-2xl font-bold mt-2">{payments.length}</p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
          <Loader2 className="animate-spin" size={20} /> Loading transactions...
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-12 text-center text-slate-400">
          No payment transactions recorded yet.
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950/60 text-xs uppercase text-slate-400">
                <tr>
                  <th className="px-4 py-3">Transaction Ref</th>
                  <th className="px-4 py-3">Booking</th>
                  <th className="px-4 py-3">Provider</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {payments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-slate-800/30">
                    <td className="px-4 py-3 font-mono text-xs">
                      {payment.txRef}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs text-slate-300">
                        {payment.booking?.bookingCode || "—"}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {payment.booking?.car?.name || ""}
                      </span>
                    </td>
                    <td className="px-4 py-3 uppercase text-xs">
                      {payment.provider}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {formatCurrency(payment.amount, payment.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs ${getStatusBadgeClass(payment.status)}`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400">
                      {formatDate(payment.verifiedAt || payment.createdAt)}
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

export default UserWallet;
