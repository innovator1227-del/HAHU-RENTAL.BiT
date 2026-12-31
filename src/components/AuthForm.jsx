import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, AlertCircle, CheckCircle2, ShieldCheck, Loader2 } from "lucide-react";

const AuthForm = ({
  title,
  description,
  submitLabel,
  role = "user",
  mode = "login", // "login" | "register"
  onSubmit,
  onSuccessNavigate = "/main",
  accent = "blue", // "blue" | "emerald"
}) => {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const validate = () => {
    const emailValue = email.trim().toLowerCase();
    if (mode === "register" && fullName.trim().length < 2) {
      return "Please enter your full name (at least 2 characters).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValue)) {
      return "Please enter a valid email address.";
    }
    if (!password) {
      return "Please enter your password.";
    }
    if (mode === "register") {
      if (password.length < 8) {
        return "Password must be at least 8 characters long.";
      }
      if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        return "Password must contain at least one letter and one number.";
      }
      if (password !== confirmPassword) {
        return "Passwords do not match.";
      }
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);
    const normalizedEmail = email.trim().toLowerCase();

    const result = onSubmit
      ? await onSubmit({
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: normalizedEmail,
          password,
          role,
        })
      : await login(normalizedEmail, password, role);

    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error || "Authentication failed. Please check your credentials.");
      return;
    }

    setSuccess(
      mode === "register"
        ? "Account created! Redirecting to your dashboard..."
        : "Signed in! Redirecting..."
    );

    const target = result.user?.role === "admin" ? "/admin" : onSuccessNavigate;
    setTimeout(() => navigate(target, { replace: true }), 250);
  };

  const buttonClasses =
    accent === "emerald"
      ? "from-emerald-500 to-teal-500 shadow-emerald-500/20"
      : "from-blue-500 to-cyan-500 shadow-cyan-500/20";

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full rounded-3xl bg-slate-900/95 p-7 sm:p-8 shadow-2xl ring-1 ring-white/10 border border-white/10 backdrop-blur-sm"
    >
      <div className="mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-white">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">{description}</p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
        >
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-400" />
          <span>{success}</span>
        </div>
      )}

      <div className="space-y-4">
        {mode === "register" && (
          <>
            <label className="block">
              <span className="text-sm font-medium text-slate-300">Full Name</span>
              <input
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Abebe Bikila"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                required
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-300">
                Phone Number <span className="text-slate-500 font-normal">(optional)</span>
              </span>
              <input
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251 9XX XXX XXX"
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              />
            </label>
          </>
        )}

        <label className="block">
          <span className="text-sm font-medium text-slate-300">Email Address</span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
            required
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-slate-300">Password</span>
          <div className="relative mt-1.5">
            <input
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === "register" ? "At least 8 chars (letters & numbers)" : "••••••••"}
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 pr-11 text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>

        {mode === "register" && (
          <label className="block">
            <span className="text-sm font-medium text-slate-300">Confirm Password</span>
            <div className="relative mt-1.5">
              <input
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-3 pr-11 text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? "Hide confirm password" : "Show confirm password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition"
              >
                {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className={`mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r ${buttonClasses} px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60`}
      >
        {isSubmitting && <Loader2 size={16} className="animate-spin" />}
        {isSubmitting ? "Please wait..." : submitLabel}
      </button>

      <div className="mt-5 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <ShieldCheck size={14} className="text-emerald-500" />
          Protected with JWT & bcrypt
        </span>
        <span>HAHU Rentals</span>
      </div>
    </form>
  );
};

export default AuthForm;
