import { useState, useEffect } from "react";
import { Loader2, CheckCircle2, AlertCircle, User } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import userService from "../services/userService";

const UserProfile = () => {
  const { user, updateUserState } = useAuth();
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    driverLicenseNumber: "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName || "",
        phone: user.phone || "",
        address: user.address || "",
        driverLicenseNumber: user.driverLicenseNumber || "",
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const updated = await userService.updateProfile(form);
      updateUserState(updated);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-sm text-slate-400 mt-1">
          Keep your contact details and driver license information up to date.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-800">
          <div className="h-14 w-14 rounded-2xl bg-sky-800/20 text-sky-700 flex items-center justify-center">
            <User size={28} />
          </div>
          <div>
            <h2 className="text-lg font-semibold">
              {user?.fullName || "Customer"}
            </h2>
            <p className="text-sm text-slate-400">{user?.email}</p>
            <span className="inline-block mt-1 rounded-full bg-slate-800 px-2.5 py-0.5 text-xs uppercase text-sky-700">
              {user?.role}
            </span>
          </div>
        </div>

        {message && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-200">
            <CheckCircle2 size={16} /> {message}
          </div>
        )}
        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm text-slate-300">Full Name</span>
            <input
              type="text"
              value={form.fullName}
              onChange={(e) =>
                setForm((p) => ({ ...p, fullName: e.target.value }))
              }
              required
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-white outline-none focus:border-blue-500"
            />
          </label>

          <label className="block">
            <span className="text-sm text-slate-300">Phone Number</span>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) =>
                setForm((p) => ({ ...p, phone: e.target.value }))
              }
              placeholder="+251 9XX XXX XXX"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-white outline-none focus:border-blue-500"
            />
          </label>

          <label className="block">
            <span className="text-sm text-slate-300">Address</span>
            <input
              type="text"
              value={form.address}
              onChange={(e) =>
                setForm((p) => ({ ...p, address: e.target.value }))
              }
              placeholder="City, Sub-city"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-white outline-none focus:border-blue-500"
            />
          </label>

          <label className="block">
            <span className="text-sm text-slate-300">
              Driver License Number
            </span>
            <input
              type="text"
              value={form.driverLicenseNumber}
              onChange={(e) =>
                setForm((p) => ({ ...p, driverLicenseNumber: e.target.value }))
              }
              placeholder="License ID"
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-white outline-none focus:border-blue-500"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-sky-800 hover:bg-sky-900 disabled:opacity-60 px-6 py-2.5 rounded-xl font-semibold text-sm transition"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            Save Changes
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserProfile;
