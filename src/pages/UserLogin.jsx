import AuthForm from "../components/AuthForm";
import { Link } from "react-router-dom";
import { ArrowLeft, Car, ShieldCheck } from "lucide-react";

const UserLogin = () => {
  return (
    <div className="flex-1 bg-slate-950 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(59,130,246,0.16),transparent_25%)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="space-y-5 text-white px-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition"
          >
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-500/10 border border-blue-500/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-sky-700">
            <Car size={14} /> Customer Access
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
            Welcome back! Sign in to your account.
          </h1>
          <p className="text-sm sm:text-base leading-7 text-slate-400">
            Access your active rentals, past booking history, saved favorites,
            and verified payment receipts.
          </p>
          <div className="pt-2 text-sm text-slate-400">
            Administrator?{" "}
            <Link
              to="/admin-login"
              className="inline-flex items-center gap-1 font-medium text-emerald-400 hover:text-emerald-300"
            >
              <ShieldCheck size={14} /> Go to Admin Login
            </Link>
          </div>
        </div>

        <div>
          <AuthForm
            title="User Login"
            description="Sign in with your customer email and password."
            submitLabel="Sign in as User"
            mode="login"
            role="user"
            onSuccessNavigate="/main"
          />

          <div className="mt-4 text-center text-sm text-slate-400">
            Don’t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-sky-700 hover:text-sky-700"
            >
              Register here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserLogin;
