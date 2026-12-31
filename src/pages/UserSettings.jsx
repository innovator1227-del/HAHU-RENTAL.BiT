import { useState } from "react";
import { Loader2, CheckCircle2, AlertCircle, Lock } from "lucide-react";
import authService from "../services/authService";
import { TOKEN_STORAGE_KEY } from "../services/api";

const UserSettings = () => {
  const [form, setForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (form.newPassword !== form.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      const result = await authService.changePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      if (result.token) {
        localStorage.setItem(TOKEN_STORAGE_KEY, result.token);
      }
      setMessage(
        "Password updated successfully. Other sessions have been signed out.",
      );
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setError(err.message || "Failed to change password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Account Settings</h1>
        <p className="text-sm text-slate-400 mt-1">
          Update your password and account security settings.
        </p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Lock size={18} className="text-sky-700" />
          <h2 className="text-lg font-semibold">Change Password</h2>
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

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <label className="block">
            <span className="text-sm text-slate-300">Current Password</span>
            <input
              type="password"
              value={form.currentPassword}
              onChange={(e) =>
                setForm((p) => ({ ...p, currentPassword: e.target.value }))
              }
              required
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-white outline-none focus:border-blue-500"
            />
          </label>

          <label className="block">
            <span className="text-sm text-slate-300">New Password</span>
            <input
              type="password"
              value={form.newPassword}
              onChange={(e) =>
                setForm((p) => ({ ...p, newPassword: e.target.value }))
              }
              placeholder="Min 8 characters with letters & numbers"
              required
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-white outline-none focus:border-blue-500"
            />
          </label>

          <label className="block">
            <span className="text-sm text-slate-300">Confirm New Password</span>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) =>
                setForm((p) => ({ ...p, confirmPassword: e.target.value }))
              }
              required
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-white outline-none focus:border-blue-500"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-sky-800 hover:bg-sky-900 disabled:opacity-60 px-6 py-2.5 rounded-xl font-semibold text-sm transition"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default UserSettings;
