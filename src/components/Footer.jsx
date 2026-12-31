import { Link } from "react-router-dom";
import { Globe2, Link2, Share2, Mail, Phone, MapPin } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Footer = () => {
  const { user, isAdmin } = useAuth();
  const admin = Boolean(user && isAdmin());

  return (
    <footer className="bg-slate-900 border-t border-slate-800 text-slate-300">
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <h2 className="text-xl font-bold text-white">HAHU RENTALS</h2>
          <p className="mt-3 text-sm text-slate-400 leading-6">
            Premium car rental platform providing reliable, affordable, and
            comfortable rides across Ethiopia.
          </p>
        </div>

        <div>
          <h3 className="text-white font-semibold mb-3">Quick Links</h3>
          {admin ? (
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/admin" className="hover:text-white transition">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin/cars" className="hover:text-white transition">
                  Manage Cars
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/bookings"
                  className="hover:text-white transition"
                >
                  Bookings
                </Link>
              </li>
              <li>
                <Link to="/admin/users" className="hover:text-white transition">
                  Users
                </Link>
              </li>
            </ul>
          ) : user ? (
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/main" className="hover:text-white transition">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link to="/cars" className="hover:text-white transition">
                  Browse Cars
                </Link>
              </li>
              <li>
                <Link to="/booking" className="hover:text-white transition">
                  Book Now
                </Link>
              </li>
              <li>
                <Link to="/history" className="hover:text-white transition">
                  Booking History
                </Link>
              </li>
            </ul>
          ) : (
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Register
                </Link>
              </li>
              <li>
                <Link to="/user-login" className="hover:text-white transition">
                  Customer Portal
                </Link>
              </li>
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-white font-semibold mb-3">
            {admin ? "Administration" : "Account & Support"}
          </h3>
          {admin ? (
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/admin/reports"
                  className="hover:text-white transition"
                >
                  Reports & Payments
                </Link>
              </li>
              <li>
                <Link
                  to="/admin/settings"
                  className="hover:text-white transition"
                >
                  Platform Settings
                </Link>
              </li>
            </ul>
          ) : user ? (
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/profile" className="hover:text-white transition">
                  My Profile
                </Link>
              </li>
              <li>
                <Link to="/wallet" className="hover:text-white transition">
                  Payments
                </Link>
              </li>
              <li>
                <Link to="/support" className="hover:text-white transition">
                  Support
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-white transition">
                  Settings
                </Link>
              </li>
            </ul>
          ) : (
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/user-login" className="hover:text-white transition">
                  User Login
                </Link>
              </li>
              <li>
                <Link to="/admin-login" className="hover:text-white transition">
                  Admin Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Create Account
                </Link>
              </li>
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-white font-semibold mb-3">Contact</h3>
          <div className="space-y-2.5 text-sm">
            <p className="flex items-center gap-2">
              <Mail size={15} className="text-sky-700" /> tebie435@email.com
            </p>
            <p className="flex items-center gap-2">
              <Phone size={15} className="text-sky-700" /> +251 978 797 484
            </p>
            <p className="flex items-center gap-2">
              <MapPin size={15} className="text-sky-700" /> Bahir Dar, Ethiopia
            </p>
          </div>
          <div className="flex flex-wrap gap-4 mt-4 text-slate-400">
            <a
              href="#top"
              aria-label="Website"
              className="hover:text-white transition"
            >
              <Globe2 size={18} />
            </a>
            <a
              href="#top"
              aria-label="Share"
              className="hover:text-white transition"
            >
              <Share2 size={18} />
            </a>
            <a
              href="#top"
              aria-label="Links"
              className="hover:text-white transition"
            >
              <Link2 size={18} />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4 text-xs text-slate-500 text-center">
        © {new Date().getFullYear()} HAHU RENTALS. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
