import { useState } from "react";
import {
  Menu,
  Search,
  User,
  LogIn,
  UserPlus,
  Shield,
  LogOut,
  ArrowLeft,
} from "lucide-react";
import Logo from "../assets/Car.png";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Header = ({ toggleSidebar, closeSidebar }) => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const handleLogout = async () => {
    closeSidebar?.();
    await logout();
    navigate("/login", { replace: true });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = searchTerm.trim();
    if (!trimmed) return;
    if (isAdmin()) {
      navigate(`/admin/cars?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate(`/cars?search=${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <header className="sticky top-0 flex items-center justify-between bg-slate-900/95 backdrop-blur border-b border-slate-800 text-white px-4 py-3 shadow-md z-50 h-16">
      <div className="flex items-center gap-3">
        <img
          src={Logo}
          alt="HAHU Rentals"
          className="w-8 h-8 object-contain rounded-full bg-slate-800 p-0.5"
        />

        {toggleSidebar && (
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Toggle navigation sidebar"
            className="cursor-pointer hover:bg-slate-800 p-1.5 rounded-lg transition"
          >
            <Menu size={20} />
          </button>
        )}

        <button
          type="button"
          onClick={() =>
            navigate(user ? (isAdmin() ? "/admin" : "/main") : "/")
          }
          className="font-bold text-sm md:text-lg tracking-tight hover:text-blue-400 transition"
        >
          HAHU Rentals
        </button>
      </div>

      <form
        onSubmit={handleSearch}
        className="hidden md:flex items-center bg-slate-800/90 border border-slate-700/60 px-3 py-1.5 rounded-lg w-72 focus-within:border-blue-500 transition"
      >
        <Search size={16} className="text-slate-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search vehicles..."
          className="bg-transparent outline-none ml-2 text-sm w-full placeholder-slate-400"
        />
      </form>

      <div className="flex items-center gap-2">
        {!user ? (
          <>
            <button
              onClick={() => navigate("/login")}
              className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-colors"
            >
              <LogIn size={16} />
              <span className="hidden sm:inline">Login</span>
            </button>
            <button
              onClick={() => navigate("/register")}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-colors"
            >
              <UserPlus size={16} />
              <span className="hidden sm:inline">Register</span>
            </button>
          </>
        ) : (
          <>
            <button
              type="button"
              onClick={() =>
                navigate(isAdmin() ? "/admin/settings" : "/profile")
              }
              className="hidden sm:flex items-center gap-2 rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs md:text-sm transition"
            >
              <User size={15} className="text-blue-400" />
              <span className="max-w-32 truncate">
                {user.fullName || user.email}
              </span>
            </button>
            {isAdmin() && (
              <button
                onClick={() => navigate("/admin")}
                className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-colors"
              >
                <Shield size={15} />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-colors"
            >
              <LogOut size={15} />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
