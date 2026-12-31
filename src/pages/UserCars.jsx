import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Search,
  Car,
  Heart,
  MapPin,
  Fuel,
  Gauge,
  Star,
  Loader2,
  Filter,
  RotateCcw,
} from "lucide-react";
import carService from "../services/carService";
import userService from "../services/userService";
import { useCars } from "../context/CarsContext";
import { resolveImageUrl } from "../services/api";
import { formatCurrency } from "../utils/format";

const UserCars = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { filtersMeta } = useCars();

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    place: searchParams.get("place") || "",
    brand: "",
    category: "",
    transmission: "",
    minPrice: "",
    maxPrice: "",
    pickupDate: searchParams.get("pickupDate") || "",
    returnDate: searchParams.get("returnDate") || "",
    sort: "popular",
    available: "true",
  });

  const [cars, setCars] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCars = useCallback(async (activeFilters) => {
    setLoading(true);
    setError("");
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(activeFilters).filter(
          ([, v]) => v !== "" && v !== undefined,
        ),
      );
      const { cars: data } = await carService.listCars({
        limit: 50,
        ...cleanParams,
      });
      setCars(data || []);
    } catch (err) {
      setError(err.message || "Failed to load vehicles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCars(filters);
    userService
      .getFavorites()
      .then((favs) => setFavoriteIds(new Set((favs || []).map((c) => c._id))))
      .catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleApply = (e) => {
    e.preventDefault();
    loadCars(filters);
  };

  const handleReset = () => {
    const reset = {
      search: "",
      place: "",
      brand: "",
      category: "",
      transmission: "",
      minPrice: "",
      maxPrice: "",
      pickupDate: "",
      returnDate: "",
      sort: "popular",
      available: "true",
    };
    setFilters(reset);
    loadCars(reset);
  };

  const toggleFav = async (carId) => {
    try {
      const res = await userService.toggleFavorite(carId);
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (res.isFavorite) next.add(carId);
        else next.delete(carId);
        return next;
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Browse & Filter Vehicles</h1>
        <p className="text-sm text-slate-400 mt-1">
          Find the right vehicle by brand, category, price, location, or travel
          dates.
        </p>
      </div>

      {/* Filters */}
      <form
        onSubmit={handleApply}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search name, model..."
              value={filters.search}
              onChange={(e) =>
                setFilters((p) => ({ ...p, search: e.target.value }))
              }
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={filters.brand}
            onChange={(e) =>
              setFilters((p) => ({ ...p, brand: e.target.value }))
            }
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="">All Brands</option>
            {filtersMeta.brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>

          <select
            value={filters.category}
            onChange={(e) =>
              setFilters((p) => ({ ...p, category: e.target.value }))
            }
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="">All Categories</option>
            {["Economy", "Sedan", "SUV", "Luxury", "VIP", "Van", "Pickup"].map(
              (c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ),
            )}
          </select>

          <select
            value={filters.place}
            onChange={(e) =>
              setFilters((p) => ({ ...p, place: e.target.value }))
            }
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="">All Locations</option>
            {filtersMeta.places.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <input
            type="number"
            min="0"
            placeholder="Min Price / day"
            value={filters.minPrice}
            onChange={(e) =>
              setFilters((p) => ({ ...p, minPrice: e.target.value }))
            }
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />

          <input
            type="number"
            min="0"
            placeholder="Max Price / day"
            value={filters.maxPrice}
            onChange={(e) =>
              setFilters((p) => ({ ...p, maxPrice: e.target.value }))
            }
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />

          <input
            type="date"
            value={filters.pickupDate}
            onChange={(e) =>
              setFilters((p) => ({ ...p, pickupDate: e.target.value }))
            }
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          />

          <select
            value={filters.sort}
            onChange={(e) =>
              setFilters((p) => ({ ...p, sort: e.target.value }))
            }
            className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="popular">Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest Added</option>
          </select>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            className="flex items-center gap-2 bg-sky-800 hover:bg-sky-900 px-5 py-2 rounded-xl text-sm font-semibold transition"
          >
            <Filter size={15} /> Apply Filters
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-xl text-sm transition"
          >
            <RotateCcw size={15} /> Reset
          </button>
        </div>
      </form>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
          <Loader2 className="animate-spin" size={20} /> Loading vehicles...
        </div>
      ) : cars.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-12 text-center text-slate-400">
          <Car size={36} className="mx-auto mb-3 text-slate-600" />
          No vehicles match your selected filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cars.map((car) => {
            const isFav = favoriteIds.has(car._id);
            return (
              <div
                key={car._id}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col hover:border-blue-500/40 transition"
              >
                <div className="relative h-44 bg-slate-800">
                  {car.image ? (
                    <img
                      src={resolveImageUrl(car.image)}
                      alt={car.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-600">
                      <Car size={36} />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 rounded-full bg-slate-950/80 px-2.5 py-0.5 text-xs text-sky-700">
                    {car.category}
                  </span>
                  <button
                    onClick={() => toggleFav(car._id)}
                    className={`absolute top-3 right-3 h-8 w-8 rounded-full flex items-center justify-center ${
                      isFav
                        ? "bg-red-500 text-white"
                        : "bg-slate-950/75 text-slate-300"
                    }`}
                  >
                    <Heart size={14} fill={isFav ? "currentColor" : "none"} />
                  </button>
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <h3 className="font-bold">{car.name}</h3>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin size={12} /> {car.place} • {car.brand}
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

                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-3">
                    <span className="flex items-center gap-1">
                      <Gauge size={12} /> {car.transmission}
                    </span>
                    <span className="flex items-center gap-1">
                      <Fuel size={12} /> {car.fuelType}
                    </span>
                    <span>{car.seats} seats</span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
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
  );
};

export default UserCars;
