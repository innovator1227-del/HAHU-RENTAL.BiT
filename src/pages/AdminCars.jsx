import { useState, useEffect, useCallback } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Upload,
  Loader2,
  Car,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import carService from "../services/carService";
import { resolveImageUrl } from "../services/api";
import { formatCurrency } from "../utils/format";

const EMPTY_FORM = {
  name: "",
  brand: "",
  model: "",
  year: new Date().getFullYear(),
  category: "Sedan",
  transmission: "Automatic",
  fuelType: "Petrol",
  seats: 5,
  plateNumber: "",
  place: "",
  pricePerDay: "",
  currency: "ETB",
  description: "",
  features: "",
  image: "",
  isAvailable: true,
  isFeatured: false,
};

const AdminCars = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [files, setFiles] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCars = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { cars: data } = await carService.listCars({
        limit: 100,
        includeInactive: "true",
      });
      setCars(data || []);
    } catch (err) {
      setError(err.message || "Failed to load vehicles.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCars();
  }, [loadCars]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (key === "plateNumber" && !value) return;
        formData.append(key, String(value));
      });
      files.forEach((file) => formData.append("images", file));

      if (editingId) {
        await carService.updateCar(editingId, formData);
        setSuccess("Vehicle updated successfully.");
      } else {
        await carService.createCar(formData);
        setSuccess("Vehicle added to fleet successfully.");
      }

      setForm(EMPTY_FORM);
      setFiles([]);
      setEditingId(null);
      await loadCars();
    } catch (err) {
      setError(err.message || "Failed to save vehicle.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (car) => {
    setEditingId(car._id);
    setForm({
      name: car.name || "",
      brand: car.brand || "",
      model: car.model || "",
      year: car.year || new Date().getFullYear(),
      category: car.category || "Sedan",
      transmission: car.transmission || "Automatic",
      fuelType: car.fuelType || "Petrol",
      seats: car.seats || 5,
      plateNumber: car.plateNumber || "",
      place: car.place || "",
      pricePerDay: car.pricePerDay || "",
      currency: car.currency || "ETB",
      description: car.description || "",
      features: Array.isArray(car.features) ? car.features.join(", ") : "",
      image: car.image || "",
      isAvailable: Boolean(car.isAvailable),
      isFeatured: Boolean(car.isFeatured),
    });
    setFiles([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (car) => {
    if (!window.confirm(`Deactivate "${car.name}" from the fleet?`)) return;
    setError("");
    setSuccess("");
    try {
      await carService.deleteCar(car._id, false);
      setSuccess(`"${car.name}" has been deactivated.`);
      await loadCars();
    } catch (err) {
      setError(err.message || "Failed to deactivate vehicle.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Manage Vehicles</h1>
        <p className="text-sm text-slate-400 mt-1">
          Add new vehicles, upload images, update pricing, and manage
          availability.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200">
          <AlertCircle size={17} /> {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-200">
          <CheckCircle2 size={17} /> {success}
        </div>
      )}

      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-lg font-semibold flex items-center gap-2">
          <Plus size={18} className="text-sky-700" />
          {editingId ? "Edit Vehicle" : "Add New Vehicle"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Vehicle Name (e.g. Toyota Corolla 2023)"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            required
            className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
          />
          <input
            type="text"
            placeholder="Brand (e.g. Toyota)"
            value={form.brand}
            onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
            required
            className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
          />
          <input
            type="text"
            placeholder="Model"
            value={form.model}
            onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
            className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
          />
          <select
            value={form.category}
            onChange={(e) =>
              setForm((p) => ({ ...p, category: e.target.value }))
            }
            className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
          >
            {["Economy", "Sedan", "SUV", "Luxury", "VIP", "Van", "Pickup"].map(
              (c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ),
            )}
          </select>
          <select
            value={form.transmission}
            onChange={(e) =>
              setForm((p) => ({ ...p, transmission: e.target.value }))
            }
            className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
          >
            <option value="Automatic">Automatic</option>
            <option value="Manual">Manual</option>
          </select>
          <select
            value={form.fuelType}
            onChange={(e) =>
              setForm((p) => ({ ...p, fuelType: e.target.value }))
            }
            className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
          >
            {["Petrol", "Diesel", "Hybrid", "Electric"].map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="City / Location (e.g. Bahir Dar)"
            value={form.place}
            onChange={(e) => setForm((p) => ({ ...p, place: e.target.value }))}
            required
            className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
          />
          <input
            type="number"
            min="1"
            step="0.01"
            placeholder="Price per day (ETB)"
            value={form.pricePerDay}
            onChange={(e) =>
              setForm((p) => ({ ...p, pricePerDay: e.target.value }))
            }
            required
            className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
          />
          <input
            type="text"
            placeholder="Plate Number (optional)"
            value={form.plateNumber}
            onChange={(e) =>
              setForm((p) => ({ ...p, plateNumber: e.target.value }))
            }
            className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
          />
          <input
            type="number"
            min="1990"
            max={new Date().getFullYear() + 2}
            placeholder="Year"
            value={form.year}
            onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))}
            className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
          />
          <input
            type="number"
            min="1"
            max="60"
            placeholder="Seats"
            value={form.seats}
            onChange={(e) => setForm((p) => ({ ...p, seats: e.target.value }))}
            className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
          />
          <input
            type="text"
            placeholder="Image URL (or upload below)"
            value={form.image}
            onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
            className="bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
          />
        </div>

        <input
          type="text"
          placeholder="Features (comma-separated: AC, GPS, Bluetooth)"
          value={form.features}
          onChange={(e) => setForm((p) => ({ ...p, features: e.target.value }))}
          className="w-full bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
        />

        <textarea
          rows={3}
          placeholder="Vehicle description"
          value={form.description}
          onChange={(e) =>
            setForm((p) => ({ ...p, description: e.target.value }))
          }
          required
          className="w-full bg-slate-950 border border-slate-700 p-3 rounded-xl text-sm outline-none focus:border-blue-500"
        />

        <div className="flex flex-wrap items-center gap-6 text-sm">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) =>
                setForm((p) => ({ ...p, isAvailable: e.target.checked }))
              }
            />
            Available for booking
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) =>
                setForm((p) => ({ ...p, isFeatured: e.target.checked }))
              }
            />
            Featured on homepage
          </label>

          <label className="flex items-center gap-2 cursor-pointer bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-xl">
            <Upload size={15} />
            <span>
              {files.length > 0
                ? `${files.length} image(s) selected`
                : "Upload Photos"}
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setFiles(Array.from(e.target.files || []))}
              className="hidden"
            />
          </label>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-sky-800 hover:bg-sky-900 disabled:opacity-60 px-6 py-2.5 rounded-xl text-sm font-semibold transition"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {editingId ? "Update Vehicle" : "Add Vehicle"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_FORM);
                setFiles([]);
              }}
              className="bg-slate-800 hover:bg-slate-700 px-5 py-2.5 rounded-xl text-sm transition"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Cars Grid */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-semibold mb-4">
          Fleet Inventory ({cars.length})
        </h2>
        {loading ? (
          <div className="flex items-center justify-center py-10 text-slate-400 gap-2">
            <Loader2 className="animate-spin" size={20} /> Loading vehicles...
          </div>
        ) : cars.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">
            No vehicles in inventory yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {cars.map((car) => (
              <div
                key={car._id}
                className={`bg-slate-950 border rounded-2xl overflow-hidden flex flex-col ${
                  car.isActive
                    ? "border-slate-800"
                    : "border-red-500/30 opacity-70"
                }`}
              >
                <div className="relative h-40 bg-slate-800">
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
                  <span className="absolute top-2 left-2 rounded-full bg-slate-950/80 px-2.5 py-0.5 text-[11px] text-sky-700">
                    {car.category}
                  </span>
                  {!car.isActive && (
                    <span className="absolute top-2 right-2 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] text-white">
                      Inactive
                    </span>
                  )}
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <h3 className="font-bold">{car.name}</h3>
                  <p className="text-xs text-slate-400">
                    {car.brand} • {car.place} • {car.seats} seats
                  </p>
                  <p className="text-sm font-semibold text-emerald-400 mt-2">
                    {formatCurrency(car.pricePerDay, car.currency)}/day
                  </p>
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => handleEdit(car)}
                      className="flex items-center gap-1 bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/30 text-amber-200 px-3 py-1.5 rounded-lg text-xs transition"
                    >
                      <Edit size={13} /> Edit
                    </button>
                    {car.isActive && (
                      <button
                        onClick={() => handleDelete(car)}
                        className="flex items-center gap-1 bg-red-600/20 hover:bg-red-600/30 border border-red-500/30 text-red-200 px-3 py-1.5 rounded-lg text-xs transition"
                      >
                        <Trash2 size={13} /> Deactivate
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminCars;
