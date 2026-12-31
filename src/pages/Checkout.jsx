import { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import bookingService from "../services/bookingService";
import paymentService from "../services/paymentService";
import {
  formatCurrency,
  formatDate,
  getStatusBadgeClass,
} from "../utils/format";

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const bookingId =
    searchParams.get("bookingId") || location.state?.booking?._id;
  const callbackTxRef =
    searchParams.get("tx_ref") || searchParams.get("trx_ref");

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [initiating, setInitiating] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [verificationResult, setVerificationResult] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const providerList = await paymentService.getProviders();
      setProviders(providerList || []);

      if (callbackTxRef) {
        setVerifying(true);
        const result = await paymentService.verifyPayment(callbackTxRef);
        setVerificationResult(result);
        if (result.booking) setBooking(result.booking);
        setVerifying(false);
      } else if (bookingId) {
        const fetched = await bookingService.getBookingById(bookingId);
        setBooking(fetched);
      }
    } catch (err) {
      setError(err.message || "Unable to load checkout information.");
      setVerifying(false);
    } finally {
      setLoading(false);
    }
  }, [bookingId, callbackTxRef]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handlePayWithChapa = async () => {
    if (!booking) return;
    setError("");
    setStatusMessage("");
    setInitiating(true);
    try {
      const result = await paymentService.initiatePayment(booking._id, "chapa");
      if (result.checkoutUrl) {
        setStatusMessage("Redirecting you securely to Chapa checkout...");
        window.location.href = result.checkoutUrl;
      } else {
        setError("Payment provider did not return a checkout URL.");
      }
    } catch (err) {
      setError(err.message || "Failed to initialize payment.");
    } finally {
      setInitiating(false);
    }
  };

  const handleManualVerify = async (txRef) => {
    setError("");
    setVerifying(true);
    try {
      const result = await paymentService.verifyPayment(txRef);
      setVerificationResult(result);
      if (result.booking) setBooking(result.booking);
    } catch (err) {
      setError(err.message || "Unable to verify payment status.");
    } finally {
      setVerifying(false);
    }
  };

  const chapaProvider = providers.find((p) => p.id === "chapa");

  if (loading || verifying) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-slate-300">
        <Loader2 size={32} className="animate-spin text-sky-700" />
        <p className="text-sm">
          {verifying
            ? "Verifying payment with Chapa server..."
            : "Loading booking details..."}
        </p>
      </div>
    );
  }

  if (verificationResult?.payment?.status === "Success") {
    return (
      <div className="max-w-xl mx-auto py-12">
        <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-8 text-center space-y-4">
          <CheckCircle2 size={56} className="text-emerald-400 mx-auto" />
          <h1 className="text-2xl font-bold text-white">Payment Verified!</h1>
          <p className="text-sm text-slate-400">
            Your payment has been verified directly with Chapa. Your reservation
            is confirmed.
          </p>
          <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 text-sm text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Transaction Ref</span>
              <span className="font-mono text-xs">
                {verificationResult.payment.txRef}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Amount Paid</span>
              <span className="font-semibold text-emerald-400">
                {formatCurrency(
                  verificationResult.payment.amount,
                  verificationResult.payment.currency,
                )}
              </span>
            </div>
            {booking && (
              <div className="flex justify-between">
                <span className="text-slate-400">Booking Code</span>
                <span className="font-mono text-xs">{booking.bookingCode}</span>
              </div>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={() => navigate("/history")}
              className="bg-sky-800 hover:bg-sky-900 px-5 py-2.5 rounded-xl font-semibold text-sm transition"
            >
              View My Bookings
            </button>
            <button
              onClick={() => navigate("/wallet")}
              className="bg-slate-800 hover:bg-slate-700 px-5 py-2.5 rounded-xl font-semibold text-sm transition"
            >
              Payment History
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-4">
        <AlertCircle size={40} className="text-amber-400 mx-auto" />
        <h1 className="text-xl font-bold">No booking selected for checkout</h1>
        <p className="text-sm text-slate-400">
          {error || "Please select a vehicle and create a booking first."}
        </p>
        <button
          onClick={() => navigate("/cars")}
          className="bg-sky-800 hover:bg-sky-900 px-5 py-2.5 rounded-xl text-sm font-semibold"
        >
          Browse Vehicles
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Booking Checkout</h1>
        <p className="text-sm text-slate-400 mt-1">
          Booking Reference:{" "}
          <span className="font-mono text-slate-200">
            {booking.bookingCode}
          </span>
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {statusMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 p-4 text-sm text-blue-200">
          <Loader2 size={16} className="animate-spin" />
          <span>{statusMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Booking Summary */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Booking Summary</h2>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs ${getStatusBadgeClass(booking.status)}`}
            >
              {booking.status}
            </span>
          </div>

          <div className="space-y-2.5 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Vehicle</span>
              <span className="font-semibold">
                {booking.car?.name || "Selected Car"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Pickup</span>
              <span>
                {formatDate(booking.pickupDate)} ({booking.pickupLocation})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Return</span>
              <span>
                {formatDate(booking.returnDate)} ({booking.returnLocation})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Duration</span>
              <span>
                {booking.rentalDays} day{booking.rentalDays > 1 ? "s" : ""}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Base Rental</span>
              <span>
                {formatCurrency(
                  booking.pricing?.basePrice,
                  booking.pricing?.currency,
                )}
              </span>
            </div>
            {booking.pricing?.addonsBreakdown?.gps > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-400">GPS Navigation</span>
                <span>
                  {formatCurrency(
                    booking.pricing.addonsBreakdown.gps,
                    booking.pricing.currency,
                  )}
                </span>
              </div>
            )}
            {booking.pricing?.addonsBreakdown?.insurance > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-400">Insurance</span>
                <span>
                  {formatCurrency(
                    booking.pricing.addonsBreakdown.insurance,
                    booking.pricing.currency,
                  )}
                </span>
              </div>
            )}
            {booking.pricing?.addonsBreakdown?.childSeat > 0 && (
              <div className="flex justify-between">
                <span className="text-slate-400">Child Seat</span>
                <span>
                  {formatCurrency(
                    booking.pricing.addonsBreakdown.childSeat,
                    booking.pricing.currency,
                  )}
                </span>
              </div>
            )}
            <hr className="border-slate-800 my-2" />
            <div className="flex justify-between text-lg font-bold">
              <span>Server-Verified Total</span>
              <span className="text-sky-700">
                {formatCurrency(
                  booking.pricing?.totalPrice,
                  booking.pricing?.currency,
                )}
              </span>
            </div>
            <div className="flex justify-between items-center pt-1">
              <span className="text-slate-400">Payment Status</span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs ${getStatusBadgeClass(booking.paymentStatus)}`}
              >
                {booking.paymentStatus}
              </span>
            </div>
          </div>
        </div>

        {/* Chapa Payment Box */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-emerald-400" size={22} />
            <h2 className="text-lg font-semibold">Pay Securely with Chapa</h2>
          </div>

          <p className="text-sm text-slate-400 leading-6">
            You will be redirected to Chapa’s official hosted checkout page to
            complete payment via Telebirr, CBE Birr, bank transfer, or card. No
            card details touch our server.
          </p>

          {chapaProvider && !chapaProvider.configured && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-200 leading-5">
              <strong>Sandbox/Live Credentials Required:</strong> Chapa API keys
              are not yet configured in <code>backend/.env</code> (
              <code>CHAPA_SECRET_KEY</code>). Payments cannot be simulated or
              marked paid without official Chapa verification. Your booking has
              been saved safely as <strong>Pending</strong>.
            </div>
          )}

          {booking.paymentStatus === "Paid" ? (
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200 flex items-center gap-2">
              <CheckCircle2 size={18} /> This booking is already paid and
              confirmed.
            </div>
          ) : booking.status === "Cancelled" ? (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
              Cancelled bookings cannot be paid.
            </div>
          ) : (
            <button
              onClick={handlePayWithChapa}
              disabled={initiating}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-700 py-3.5 px-6 rounded-xl font-semibold transition"
            >
              {initiating ? (
                <>
                  <Loader2 size={18} className="animate-spin" /> Initializing
                  Chapa Checkout...
                </>
              ) : (
                <>
                  <CreditCard size={18} />
                  Pay{" "}
                  {formatCurrency(
                    booking.pricing?.totalPrice,
                    booking.pricing?.currency,
                  )}{" "}
                  with Chapa
                  <ExternalLink size={15} />
                </>
              )}
            </button>
          )}

          {booking.latestPayment?.txRef && booking.paymentStatus !== "Paid" && (
            <button
              type="button"
              onClick={() => handleManualVerify(booking.latestPayment.txRef)}
              className="w-full flex items-center justify-center gap-2 border border-slate-700 hover:bg-slate-800 py-2.5 px-4 rounded-xl text-sm transition"
            >
              <RefreshCw size={15} /> Re-verify Payment (
              {booking.latestPayment.txRef})
            </button>
          )}

          <button
            type="button"
            onClick={() => navigate("/history")}
            className="w-full text-center text-xs text-slate-400 hover:text-white transition"
          >
            Pay later — view booking in My Bookings
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
