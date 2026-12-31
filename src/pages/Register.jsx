import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import AuthForm from "../components/AuthForm";
import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register } = useAuth();

  return (
    <div className="flex-1 bg-slate-950 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.16),transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(16,185,129,0.14),transparent_28%)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="space-y-6 text-white px-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition"
          >
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <div>
            <span className="inline-flex rounded-full bg-blue-500/10 border border-blue-500/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-sky-700">
              Join HAHU Rentals
            </span>
            <h1 className="mt-4 text-3xl sm:text-5xl font-bold leading-tight">
              Start renting reliable vehicles in minutes.
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-400 leading-7">
              Create your customer account to check real-time vehicle
              availability, manage bookings, and complete verified Chapa
              payments.
            </p>
          </div>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
              Real-time availability & instant server-calculated pricing
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
              Secure online payments with server-side Chapa verification
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
              Full booking history, favorites, and profile management
            </li>
          </ul>
        </div>

        <div>
          <AuthForm
            title="Create an Account"
            description="Register a customer account to browse and reserve vehicles."
            submitLabel="Create Account"
            mode="register"
            role="user"
            onSubmit={register}
            onSuccessNavigate="/main"
          />

          <div className="mt-4 text-center text-sm text-slate-400">
            Already have an account?{" "}
            <Link
              to="/user-login"
              className="font-semibold text-sky-700 hover:text-sky-700"
            >
              Sign in here
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
