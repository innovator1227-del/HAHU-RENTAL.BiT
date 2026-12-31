import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Car,
  CalendarDays,
  CreditCard,
  Heart,
  MapPin,
  Fuel,
  Gauge,
  Star,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useCars } from "../context/CarsContext";
import { useAuth } from "../context/AuthContext";
import userService from "../services/userService";
import { resolveImageUrl } from "../services/api";
import {
  formatCurrency,
  formatDate,
  getStatusBadgeClass,
} from "../utils/format";

const Main = () => {
  const { cars, loading, error, fetchCars } = useCars();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [selectedCar, setSelectedCar] = useState(null);
  const [activity, setActivity] = useState(null);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [activityLoading, setActivityLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    setActivityLoading(true);
    try {
      const [actData, favs] = await Promise.all([
        userService.getActivity(),
        userService.getFavorites(),
      ]);
      setActivity(actData);
      setFavoriteIds(new Set((favs || []).map((c) => c._id)));
    } catch {
      // Keep UI functional even if activity call fails
    } finally {
      setActivityLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchCars({ search: search.trim() || undefined });
  };

  const handleToggleFavorite = async (carId) => {
    try {
      const result = await userService.toggleFavorite(carId);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (result.isFavorite) next.add(carId);
        else next.delete(carId);
        return next;
      });
    } catch {
      // Ignore quietly
    }
  };

  const availableCarsCount = cars.filter((c) => c.isAvailable).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {user?.fullName?.split(" ")[0] || "Customer"}
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Track your bookings, payments, and explore available vehicles.
          </p>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex items-center bg-slate-900 border border-slate-700 px-3 py-2 rounded-xl w-full md:w-80 focus-within:border-blue-500 transition"
        >
          <Search size={17} className="text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cars by name, brand, city..."
            className="bg-transparent outline-none ml-2 text-sm w-full placeholder-slate-400"
          />
        </form>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-sm">
            <span>Available Cars</span>
            <Car size={18} className="text-sky-700" />
          </div>
          <p className="text-2xl font-bold mt-2">{availableCarsCount}</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-sm">
            <span>Total Bookings</span>
            <CalendarDays size={18} className="text-emerald-400" />
          </div>
          <p className="text-2xl font-bold mt-2">
            {activityLoading ? "—" : (activity?.totalBookings ?? 0)}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-sm">
            <span>Active Rentals</span>
            <Gauge size={18} className="text-cyan-400" />
          </div>
          <p className="text-2xl font-bold mt-2">
            {activityLoading ? "—" : (activity?.activeBookings ?? 0)}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
          <div className="flex items-center justify-between text-slate-400 text-sm">
            <span>Verified Spend</span>
            <CreditCard size={18} className="text-purple-400" />
          </div>
          <p className="text-2xl font-bold mt-2">
            {activityLoading ? "—" : formatCurrency(activity?.totalSpent || 0)}
          </p>
        </div>
      </div>

      {/* Recent Bookings Snapshot */}
      {activity?.recentBookings?.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Recent Bookings</h2>
            <button
              onClick={() => navigate("/history")}
              className="text-sm text-sky-700 hover:underline"
            >
              View All
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2.5 pr-4">Code</th>
                  <th className="py-2.5 pr-4">Vehicle</th>
                  <th className="py-2.5 pr-4">Dates</th>
                  <th className="py-2.5 pr-4">Total</th>
                  <th className="py-2.5 pr-4">Booking</th>
                  <th className="py-2.5">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {activity.recentBookings.slice(0, 4).map((booking) => (
                  <tr key={booking._id} className="hover:bg-slate-800/30">
                    <td className="py-3 pr-4 font-mono text-xs text-slate-300">
                      {booking.bookingCode}
                    </td>
                    <td className="py-3 pr-4 font-medium">
                      {booking.car?.name || "Vehicle"}
                    </td>
                    <td className="py-3 pr-4 text-slate-400">
                      {formatDate(booking.pickupDate)} →{" "}
                      {formatDate(booking.returnDate)}
                    </td>
                    <td className="py-3 pr-4 font-medium">
                      {formatCurrency(
                        booking.pricing?.totalPrice,
                        booking.pricing?.currency,
                      )}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs ${getStatusBadgeClass(booking.status)}`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs ${getStatusBadgeClass(booking.paymentStatus)}`}
                      >
                        {booking.paymentStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Car Details Modal */}
      {selectedCar && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 p-6 rounded-2xl w-full max-w-lg relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedCar(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white text-xl cursor-pointer"
            >
              ✕
            </button>

            <div className="h-56 bg-slate-800 rounded-xl overflow-hidden mb-4">
              {selectedCar.image ? (
                <img
                  src={resolveImageUrl(selectedCar.image)}
                  alt={selectedCar.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-600">
                  <Car size={48} />
                </div>
              )}
            </div>

            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-xl font-bold">{selectedCar.name}</h2>
                <p className="text-sm text-slate-400">
                  {selectedCar.brand} • {selectedCar.category} •{" "}
                  {selectedCar.year}
                </p>
              </div>
              <span className="text-emerald-400 font-bold">
                {formatCurrency(selectedCar.pricePerDay, selectedCar.currency)}
                /day
              </span>
            </div>

            <p className="text-sm text-slate-300 mt-3 leading-6">
              {selectedCar.description}
            </p>

            <div className="grid grid-cols-2 gap-3 mt-4 text-sm text-slate-300">
              <div className="bg-slate-800/70 rounded-xl p-2.5 flex items-center gap-2">
                <MapPin size={15} className="text-sky-700" />{" "}
                {selectedCar.place}
              </div>
              <div className="bg-slate-800/70 rounded-xl p-2.5 flex items-center gap-2">
                <Gauge size={15} className="text-sky-700" />{" "}
                {selectedCar.transmission}
              </div>
              <div className="bg-slate-800/70 rounded-xl p-2.5 flex items-center gap-2">
                <Fuel size={15} className="text-sky-700" />{" "}
                {selectedCar.fuelType}
              </div>
              <div className="bg-slate-800/70 rounded-xl p-2.5">
                {selectedCar.seats} Seats
              </div>
            </div>

            {selectedCar.features?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4">
                {selectedCar.features.map((feat) => (
                  <span
                    key={feat}
                    className="rounded-full bg-slate-800 border border-slate-700 px-3 py-1 text-xs text-slate-300"
                  >
                    {feat}
                  </span>
                ))}
              </div>
            )}

            <button
              disabled={!selectedCar.isAvailable}
              onClick={() => {
                setSelectedCar(null);
                navigate(`/booking?carId=${selectedCar._id}`, {
                  state: { car: selectedCar },
                });
              }}
              className="mt-5 w-full bg-sky-800 hover:bg-sky-900 disabled:bg-slate-700 py-3 rounded-xl font-semibold transition"
            >
              {selectedCar.isAvailable
                ? "Book This Vehicle"
                : "Currently Unavailable"}
            </button>
          </div>
        </div>
      )}

      {/* Available Cars */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Featured Fleet</h2>
          <button
            onClick={() => navigate("/cars")}
            className="text-sm text-sky-700 hover:underline"
          >
            Browse & Filter All
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12 text-slate-400 gap-2">
            <Loader2 className="animate-spin" size={20} /> Loading vehicles...
          </div>
        ) : cars.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
            No vehicles match your search.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {cars.slice(0, 6).map((car) => {
              const isFav = favoriteIds.has(car._id);
              return (
                <div
                  key={car._id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow hover:border-blue-500/40 transition flex flex-col"
                >
                  <div className="relative h-44 bg-slate-800">
                    {car.image ? (
                      <img
                        src={resolveImageUrl(car.image)}
                        alt={car.name}
                        onClick={() => setSelectedCar(car)}
                        className="w-full h-full object-cover cursor-pointer"
                      />
                    ) : (
                      <div
                        onClick={() => setSelectedCar(car)}
                        className="w-full h-full flex items-center justify-center text-slate-600 cursor-pointer"
                      >
                        <Car size={36} />
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(car._id)}
                      aria-label={
                        isFav ? "Remove from favorites" : "Add to favorites"
                      }
                      className={`absolute top-3 right-3 h-8 w-8 rounded-full flex items-center justify-center backdrop-blur transition ${
                        isFav
                          ? "bg-red-500/90 text-white"
                          : "bg-slate-950/70 text-slate-300 hover:text-white"
                      }`}
                    >
                      <Heart size={15} fill={isFav ? "currentColor" : "none"} />
                    </button>
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-white">{car.name}</h3>
                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                          <MapPin size={12} /> {car.place} • {car.category}
                        </p>
                      </div>
                      {car.reviewCount > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs text-yellow-400">
                          <Star size={12} fill="currentColor" />{" "}
                          {car.averageRating}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-slate-400 mt-2 line-clamp-2 flex-1">
                      {car.description}
                    </p>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-emerald-400 font-bold text-sm">
                        {formatCurrency(car.pricePerDay, car.currency)}/day
                      </span>
                      <button
                        disabled={!car.isAvailable}
                        onClick={() =>
                          navigate(`/booking?carId=${car._id}`, {
                            state: { car },
                          })
                        }
                        className="bg-sky-800 hover:bg-sky-900 disabled:bg-slate-700 px-4 py-1.5 rounded-lg text-xs font-semibold transition"
                      >
                        {car.isAvailable ? "Rent Now" : "Unavailable"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Main;
