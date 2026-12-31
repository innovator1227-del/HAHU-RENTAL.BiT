import { useNavigate, Link } from "react-router-dom";
import { User, ShieldCheck, UserPlus, ArrowLeft } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-950 via-slate-900 to-slate-800 px-4 py-10">
      <div className="w-full max-w-2xl rounded-3xl bg-white/5 backdrop-blur-xl p-8 md:p-10 shadow-2xl border border-white/10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition mb-6"
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-blue-400 font-semibold">
            Welcome Back
          </p>
          <h1 className="mt-3 text-3xl md:text-4xl font-bold text-white">
            Choose Your Access
          </h1>
          <p className="mt-3 text-sm text-slate-400 max-w-md mx-auto leading-6">
            Select how you want to continue. Customers explore and book vehicles; administrators manage the fleet, bookings, and payments.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          <button
            onClick={() => navigate("/user-login")}
            className="group rounded-2xl bg-linear-to-r from-blue-600 to-cyan-600 px-5 py-6 text-sm font-semibold text-white shadow-lg hover:shadow-blue-500/30 hover:scale-[1.02] transition-all duration-300"
          >
            <div className="flex flex-col items-center gap-2">
              <User size={24} />
              <span>User Login</span>
              <span className="text-xs font-normal text-blue-100/80">Browse & rent cars</span>
            </div>
          </button>

          <button
            onClick={() => navigate("/admin-login")}
            className="group rounded-2xl bg-linear-to-r from-emerald-600 to-teal-600 px-5 py-6 text-sm font-semibold text-white shadow-lg hover:shadow-emerald-500/30 hover:scale-[1.02] transition-all duration-300"
          >
            <div className="flex flex-col items-center gap-2">
              <ShieldCheck size={24} />
              <span>Admin Login</span>
              <span className="text-xs font-normal text-emerald-100/80">Manage platform</span>
            </div>
          </button>

          <button
            onClick={() => navigate("/register")}
            className="group rounded-2xl bg-white/10 px-5 py-6 text-sm font-semibold text-white border border-white/15 hover:bg-white/15 hover:scale-[1.02] transition-all duration-300"
          >
            <div className="flex flex-col items-center gap-2">
              <UserPlus size={24} />
              <span>Register</span>
              <span className="text-xs font-normal text-slate-300">Create account</span>
            </div>
          </button>
        </div>

        <div className="mt-10 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} HAHU Rentals. All rights reserved.
        </div>
      </div>
    </div>
  );
}
