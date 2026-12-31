import AuthForm from "../components/AuthForm";
import { Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";

const AdminLogin = () => {
  return (
    <div className="flex-1 bg-slate-950 bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.16),transparent_30%),radial-gradient(circle_at_bottom_left,_rgba(59,130,246,0.14),transparent_25%)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="space-y-5 text-white px-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition"
          >
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
            <ShieldCheck size={14} /> Restricted Admin Portal
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
            Admin login for platform management.
          </h1>
          <p className="text-sm sm:text-base leading-7 text-slate-400">
            Sign in with an authorized administrator account to manage the
            fleet, review bookings, monitor verified payments, and administer
            users.
          </p>
          <div className="pt-2 text-sm text-slate-400">
            Looking to rent a car?{" "}
            <Link
              to="/user-login"
              className="font-medium text-sky-700 hover:text-sky-700"
            >
              Sign in as a customer
            </Link>
          </div>
        </div>

        <div>
          <AuthForm
            title="Admin Login"
            description="Enter your administrator credentials to access the dashboard."
            submitLabel="Sign in as Admin"
            mode="login"
            role="admin"
            accent="emerald"
            onSuccessNavigate="/admin"
          />
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
