import { useState, useEffect } from "react";
import { Loader2, CheckCircle2, AlertCircle, Settings } from "lucide-react";
import adminService from "../services/adminService";

const AdminSettings = () => {
  const [form, setForm] = useState({
    companyName: "HAHU RENTALS",
    supportEmail: "",
    supportPhone: "",
    headquarters: "",
    defaultCurrency: "ETB",
    cancellationPolicyHours: 24,
    addonPrices: { gps: 150, insurance: 350, childSeat: 100 },
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    adminService
      .getSettings()
      .then((settings) => {
        if (settings) {
          setForm({
            companyName: settings.companyName || "HAHU RENTALS",
            supportEmail: settings.supportEmail || "",
            supportPhone: settings.supportPhone || "",
            headquarters: settings.headquarters || "",
            defaultCurrency: settings.defaultCurrency || "ETB",
            cancellationPolicyHours: settings.cancellationPolicyHours ?? 24,
            addonPrices: {
              gps: settings.addonPrices?.gps ?? 150,
              insurance: settings.addonPrices?.insurance ?? 350,
              childSeat: settings.addonPrices?.childSeat ?? 100,
            },
          });
        }
      })
      .catch((err) => setError(err.message || "Failed to load settings."))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      await adminService.updateSettings({
        ...form,
        cancellationPolicyHours: Number(form.cancellationPolicyHours),
        addonPrices: {
          gps: Number(form.addonPrices.gps),
          insurance: Number(form.addonPrices.insurance),
          childSeat: Number(form.addonPrices.childSeat),
        },
      });
      setMessage("Platform settings updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-400 gap-2">
        <Loader2 className="animate-spin" size={20} /> Loading settings...
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Platform Settings</h1>
        <p className="text-sm text-slate-400 mt-1">
          Configure pricing add-ons, cancellation policy, and company contact
          details.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-sm text-emerald-200">
          <CheckCircle2 size={16} /> {message}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-200">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5"
      >
        <div className="flex items-center gap-2 text-lg font-semibold">
          <Settings size={18} className="text-sky-700" /> General Configuration
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <label className="block">
            <span className="text-xs text-slate-400">Company Name</span>
            <input
              type="text"
              value={form.companyName}
              onChange={(e) =>
                setForm((p) => ({ ...p, companyName: e.target.value }))
              }
              className="mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs text-slate-400">Support Email</span>
            <input
              type="email"
              value={form.supportEmail}
              onChange={(e) =>
                setForm((p) => ({ ...p, supportEmail: e.target.value }))
              }
              className="mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs text-slate-400">Support Phone</span>
            <input
              type="text"
              value={form.supportPhone}
              onChange={(e) =>
                setForm((p) => ({ ...p, supportPhone: e.target.value }))
              }
              className="mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs text-slate-400">Headquarters</span>
            <input
              type="text"
              value={form.headquarters}
              onChange={(e) =>
                setForm((p) => ({ ...p, headquarters: e.target.value }))
              }
              className="mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm"
            />
          </label>
          <label className="block">
            <span className="text-xs text-slate-400">Default Currency</span>
            <select
              value={form.defaultCurrency}
              onChange={(e) =>
                setForm((p) => ({ ...p, defaultCurrency: e.target.value }))
              }
              className="mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm"
            >
              <option value="ETB">ETB</option>
              <option value="USD">USD</option>
            </select>
          </label>
          <label className="block">
            <span className="text-xs text-slate-400">
              Free Cancellation Window (hours)
            </span>
            <input
              type="number"
              min="0"
              value={form.cancellationPolicyHours}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  cancellationPolicyHours: e.target.value,
                }))
              }
              className="mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm"
            />
          </label>
        </div>

        <div className="border-t border-slate-800 pt-4">
          <h3 className="text-sm font-semibold mb-3">
            Server-Side Add-on Prices (per day)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-xs text-slate-400">GPS Navigation</span>
              <input
                type="number"
                min="0"
                value={form.addonPrices.gps}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    addonPrices: { ...p.addonPrices, gps: e.target.value },
                  }))
                }
                className="mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Full Insurance</span>
              <input
                type="number"
                min="0"
                value={form.addonPrices.insurance}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    addonPrices: {
                      ...p.addonPrices,
                      insurance: e.target.value,
                    },
                  }))
                }
                className="mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs text-slate-400">Child Seat</span>
              <input
                type="number"
                min="0"
                value={form.addonPrices.childSeat}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    addonPrices: {
                      ...p.addonPrices,
                      childSeat: e.target.value,
                    },
                  }))
                }
                className="mt-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm"
              />
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 bg-sky-800 hover:bg-sky-900 disabled:opacity-60 px-6 py-2.5 rounded-xl text-sm font-semibold transition"
        >
          {saving && <Loader2 size={15} className="animate-spin" />}
          Save Settings
        </button>
      </form>
    </div>
  );
};

export default AdminSettings;
