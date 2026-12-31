import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, Loader2, Car, MapPin } from "lucide-react";
import userService from "../services/userService";
import { resolveImageUrl } from "../services/api";
import { formatCurrency } from "../utils/format";

const UserFavorite = () => {
  const navigate = useNavigate();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    userService
      .getFavorites()
      .then((data) => setCars(data || []))
      .catch((err) => setError(err.message || "Failed to load favorites."))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (carId) => {
    try {
      await userService.toggleFavorite(carId);
      setCars((prev) => prev.filter((c) => c._id !== carId));
    } catch (err) {
      setError(err.message || "Unable to remove favorite.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Favorite Vehicles</h1>
        <p className="text-sm text-slate-400 mt-1">
          Vehicles you saved for quick access.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
          <Loader2 className="animate-spin" size={20} /> Loading favorites...
        </div>
      ) : cars.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-12 text-center text-slate-400">
          <Heart size={36} className="mx-auto mb-3 text-slate-600" />
          <p className="text-white font-medium">No favorite cars saved yet</p>
          <button
            onClick={() => navigate("/cars")}
            className="mt-4 bg-sky-800 hover:bg-sky-900 px-4 py-2 rounded-xl text-sm text-white"
          >
            Browse Vehicles
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {cars.map((car) => (
            <div
              key={car._id}
              className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden flex flex-col"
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
                    <Car size={32} />
                  </div>
                )}
                <button
                  onClick={() => handleRemove(car._id)}
                  className="absolute top-3 right-3 h-8 w-8 rounded-full bg-red-500 text-white flex items-center justify-center"
                >
                  <Heart size={14} fill="currentColor" />
                </button>
              </div>
              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-bold">{car.name}</h3>
                <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                  <MapPin size={12} /> {car.place} • {car.category}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-emerald-400 font-bold text-sm">
                    {formatCurrency(car.pricePerDay, car.currency)}/day
                  </span>
                  <button
                    onClick={() =>
                      navigate(`/booking?carId=${car._id}`, { state: { car } })
                    }
                    className="bg-sky-800 hover:bg-sky-900 px-4 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserFavorite;
