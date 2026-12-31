import { useState, useEffect, useMemo } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import {
  Calendar,
  MapPin,
  Phone,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Car,
} from "lucide-react";
import { useCars } from "../context/CarsContext";
import bookingService from "../services/bookingService";
import carService from "../services/carService";
import { resolveImageUrl } from "../services/api";
import { formatCurrency } from "../utils/format";

const BookingForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { cars, publicSettings } = useCars();

  const initialCarId =
    searchParams.get("carId") || location.state?.car?._id || "";

  const [selectedCarId, setSelectedCarId] = useState(initialCarId);
  const [car, setCar] = useState(location.state?.car || null);
  const [carLoading, setCarLoading] = useState(false);

  const [formData, setFormData] = useState({
    pickupDate: searchParams.get("pickupDate") || "",
    returnDate: searchParams.get("returnDate") || "",
    pickupLocation:
      searchParams.get("place") || location.state?.car?.place || "",
    returnLocation:
      searchParams.get("place") || location.state?.car?.place || "",
    notes: "",
    options: {
      gps: false,
      insurance: false,
      childSeat: false,
    },
  });

  const [availability, setAvailability] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedCarId) {
      setCar(null);
      return;
    }

    const found = cars.find((c) => c._id === selectedCarId);
    if (found) {
      setCar(found);
      setFormData((prev) => ({
        ...prev,
        pickupLocation: prev.pickupLocation || found.place,
        returnLocation: prev.returnLocation || found.place,
      }));
      return;
    }

    setCarLoading(true);
    carService
      .getCarById(selectedCarId)
      .then((fetched) => {
        setCar(fetched);
        setFormData((prev) => ({
          ...prev,
          pickupLocation: prev.pickupLocation || fetched.place,
          returnLocation: prev.returnLocation || fetched.place,
        }));
      })
      .catch(() => setCar(null))
      .finally(() => setCarLoading(false));
  }, [selectedCarId, cars]);

  useEffect(() => {
    const check = async () => {
      if (!selectedCarId || !formData.pickupDate || !formData.returnDate) {
        setAvailability(null);
        return;
      }
      if (new Date(formData.returnDate) <= new Date(formData.pickupDate)) {
        setAvailability({
          available: false,
          reason: "Return date must be after pickup date.",
        });
        return;
      }
      setCheckingAvailability(true);
      try {
        const res = await bookingService.checkAvailability({
          carId: selectedCarId,
          pickupDate: formData.pickupDate,
          returnDate: formData.returnDate,
        });
        setAvailability(res);
      } catch (err) {
        setAvailability({ available: false, reason: err.message });
      } finally {
        setCheckingAvailability(false);
      }
    };
    check();
  }, [selectedCarId, formData.pickupDate, formData.returnDate]);

  const addonPrices = useMemo(
    () =>
      publicSettings?.addonPrices || {
        gps: 150,
        insurance: 350,
        childSeat: 100,
      },
    [publicSettings],
  );

  const estimate = useMemo(() => {
    if (!car || !formData.pickupDate || !formData.returnDate) return null;
    const diffMs =
      new Date(formData.returnDate).getTime() -
      new Date(formData.pickupDate).getTime();
    const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    if (days < 1) return null;

    const basePrice = days * Number(car.pricePerDay || 0);
    const addonsPrice =
      (formData.options.gps ? addonPrices.gps * days : 0) +
      (formData.options.insurance ? addonPrices.insurance * days : 0) +
      (formData.options.childSeat ? addonPrices.childSeat * days : 0);

    return { days, basePrice, addonsPrice, total: basePrice + addonsPrice };
  }, [
    car,
    formData.pickupDate,
    formData.returnDate,
    formData.options,
    addonPrices,
  ]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setFormData((prev) => ({
        ...prev,
        options: { ...prev.options, [name]: checked },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!selectedCarId) {
      setError("Please select a vehicle to book.");
      return;
    }
    if (!estimate || estimate.days < 1) {
      setError("Return date must be at least one day after pickup date.");
      return;
    }
    if (availability && !availability.available) {
      setError(
        availability.reason || "Vehicle is not available for these dates.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const booking = await bookingService.createBooking({
        carId: selectedCarId,
        pickupDate: formData.pickupDate,
        returnDate: formData.returnDate,
        pickupLocation: formData.pickupLocation.trim(),
        returnLocation: formData.returnLocation.trim(),
        options: formData.options,
        notes: formData.notes.trim(),
      });

      navigate(`/checkout?bookingId=${booking._id}`, { state: { booking } });
    } catch (err) {
      setError(err.message || "Failed to create booking.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsApp = () => {
    const message = `Hi, I'm interested in renting ${car?.name || "a vehicle"}. Pickup: ${formData.pickupDate}, Return: ${formData.returnDate}`;
    const url = `https://wa.me/251978797484?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  };

  const handleCall = () => {
    window.location.href = "tel:+251978797484";
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Reserve a Vehicle</h1>
        <p className="text-sm text-slate-400 mt-1">
          Select your vehicle and dates. Final total is verified and calculated
          securely on our server.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-5"
        >
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Select Vehicle
            </label>
            <select
              value={selectedCarId}
              onChange={(e) => setSelectedCarId(e.target.value)}
              required
              className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none focus:border-blue-500"
            >
              <option value="">-- Choose an available car --</option>
              {cars
                .filter((c) => c.isAvailable)
                .map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.place}) —{" "}
                    {formatCurrency(c.pricePerDay, c.currency)}/day
                  </option>
                ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-2">
                <Calendar size={14} className="text-sky-700" /> Pickup Date
              </label>
              <input
                type="date"
                name="pickupDate"
                min={today}
                value={formData.pickupDate}
                onChange={handleChange}
                required
                className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-2">
                <Calendar size={14} className="text-sky-700" /> Return Date
              </label>
              <input
                type="date"
                name="returnDate"
                min={formData.pickupDate || today}
                value={formData.returnDate}
                onChange={handleChange}
                required
                className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {checkingAvailability && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Loader2 size={14} className="animate-spin" /> Checking vehicle
              availability...
            </div>
          )}

          {!checkingAvailability && availability && (
            <div
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm ${
                availability.available
                  ? "bg-emerald-500/10 border border-emerald-500/30 text-emerald-300"
                  : "bg-red-500/10 border border-red-500/30 text-red-300"
              }`}
            >
              {availability.available ? (
                <>
                  <CheckCircle2 size={16} /> Vehicle is available for these
                  dates!
                </>
              ) : (
                <>
                  <AlertCircle size={16} />{" "}
                  {availability.reason ||
                    "Vehicle is already booked for overlapping dates."}
                </>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-2">
                <MapPin size={14} className="text-sky-700" /> Pickup Location
              </label>
              <input
                type="text"
                name="pickupLocation"
                value={formData.pickupLocation}
                onChange={handleChange}
                placeholder="e.g., Bahir Dar Airport"
                required
                className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-2">
                <MapPin size={14} className="text-sky-700" /> Return Location
              </label>
              <input
                type="text"
                name="returnLocation"
                value={formData.returnLocation}
                onChange={handleChange}
                placeholder="e.g., Bahir Dar City Center"
                required
                className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-200 mb-3">
              Optional Add-ons
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm cursor-pointer hover:border-blue-500/40">
                <input
                  type="checkbox"
                  name="gps"
                  checked={formData.options.gps}
                  onChange={handleChange}
                />
                <span>
                  GPS Navigation
                  <span className="block text-xs text-slate-400">
                    +{formatCurrency(addonPrices.gps)}/day
                  </span>
                </span>
              </label>

              <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm cursor-pointer hover:border-blue-500/40">
                <input
                  type="checkbox"
                  name="insurance"
                  checked={formData.options.insurance}
                  onChange={handleChange}
                />
                <span>
                  Full Insurance
                  <span className="block text-xs text-slate-400">
                    +{formatCurrency(addonPrices.insurance)}/day
                  </span>
                </span>
              </label>

              <label className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-sm cursor-pointer hover:border-blue-500/40">
                <input
                  type="checkbox"
                  name="childSeat"
                  checked={formData.options.childSeat}
                  onChange={handleChange}
                />
                <span>
                  Child Seat
                  <span className="block text-xs text-slate-400">
                    +{formatCurrency(addonPrices.childSeat)}/day
                  </span>
                </span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Notes{" "}
              <span className="text-slate-500 font-normal">(optional)</span>
            </label>
            <textarea
              name="notes"
              rows={2}
              value={formData.notes}
              onChange={handleChange}
              placeholder="Flight number, pickup time, or special requests..."
              className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-white outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={
                submitting ||
                checkingAvailability ||
                (availability && !availability.available)
              }
              className="flex-1 flex items-center justify-center gap-2 bg-sky-800 hover:bg-sky-900 disabled:bg-slate-700 py-3 px-6 rounded-xl font-semibold transition"
            >
              {submitting && <Loader2 size={16} className="animate-spin" />}
              {submitting
                ? "Creating Booking..."
                : "Create Booking & Continue to Payment"}
            </button>
            <button
              type="button"
              onClick={handleWhatsApp}
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 py-3 px-4 rounded-xl font-semibold text-sm transition"
            >
              <MessageCircle size={17} /> WhatsApp
            </button>
            <button
              type="button"
              onClick={handleCall}
              className="flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 py-3 px-4 rounded-xl font-semibold text-sm transition"
            >
              <Phone size={17} /> Call
            </button>
          </div>
        </form>

        {/* Summary Card */}
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl h-fit space-y-4">
          <h2 className="text-lg font-semibold">Summary</h2>
          {carLoading ? (
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Loader2 size={16} className="animate-spin" /> Loading vehicle...
            </div>
          ) : car ? (
            <>
              <div className="h-40 rounded-xl overflow-hidden bg-slate-800">
                {car.image ? (
                  <img
                    src={resolveImageUrl(car.image)}
                    alt={car.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-600">
                    <Car size={32} />
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-bold text-white">{car.name}</h3>
                <p className="text-xs text-slate-400">
                  {car.brand} • {car.category} • {car.place}
                </p>
                <p className="text-emerald-400 font-semibold mt-1">
                  {formatCurrency(car.pricePerDay, car.currency)}/day
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-400">
              Select a vehicle to preview pricing details.
            </p>
          )}

          {estimate && (
            <div className="border-t border-slate-800 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Duration</span>
                <span>
                  {estimate.days} day{estimate.days > 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Base rental</span>
                <span>{formatCurrency(estimate.basePrice, car?.currency)}</span>
              </div>
              {estimate.addonsPrice > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>Add-ons</span>
                  <span>
                    {formatCurrency(estimate.addonsPrice, car?.currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-bold text-white text-base pt-2 border-t border-slate-800">
                <span>Estimated Total</span>
                <span className="text-sky-700">
                  {formatCurrency(estimate.total, car?.currency)}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Exact total is recalculated on the backend when your booking is
                saved.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingForm;
