import { useState } from "react";
import { Menu, Search, User, Shield, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Header = ({ toggleSidebar, closeSidebar, showSidebarToggle = true }) => {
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

    navigate(
      `${isAdmin() ? "/admin/cars" : "/cars"}?search=${encodeURIComponent(trimmed)}`,
    );
  };

  return (
    <header
      className="sticky top-0 z-40 h-16 flex items-center justify-between
      gap-3 px-4 md:px-6 bg-slate-900/95 backdrop-blur
      border-b border-slate-800 shadow-md"
    >
      {/* Left Header Section */}
      <div className="flex items-center gap-4">
        {showSidebarToggle ? (
          <>
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Toggle sidebar"
              className="p-2 rounded-lg hover:bg-slate-800 transition shrink-0 cursor-pointer"
            >
              <Menu size={21} />
            </button>

            <h1 className="text-sm md:text-base font-bold tracking-wide text-slate-100">
              Car Rental
              <span className="text-sky-400 ml-1.5">& Ride Platform</span>
            </h1>
          </>
        ) : (
          <button
            type="button"
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-sm font-semibold
           text-slate-300 hover:text-sky-400 transition-colors whitespace-nowrap cursor-pointer"
          >
            Car Rental
          </button>
        )}
      </div>
      {/* Search */}
      <form
        onSubmit={handleSearch}
        className="hidden md:flex items-center gap-2 bg-slate-800
        border border-slate-700 px-3 py-2 rounded-lg
        w-full max-w-md focus-within:border-sky-500 transition"
      >
        <Search size={18} className="text-slate-400 shrink-0" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search vehicles..."
          className="bg-transparent outline-none text-sm w-full
          placeholder-slate-400"
        />
      </form>

      {/* Account Actions */}
      <div className="flex items-center gap-2 md:gap-4">
        {!user ? (
          <>
            <button
              onClick={() => navigate("/login")}
              className="px-3 py-2 rounded-lg bg-sky-600
              hover:bg-sky-700 text-sm font-medium transition cursor-pointer"
            >
              Login
            </button>

            <button
              onClick={() => navigate("/register")}
              className="px-3 py-2 rounded-lg bg-emerald-600
              hover:bg-emerald-700 text-sm font-medium transition cursor-pointer"
            >
              Register
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() =>
                navigate(isAdmin() ? "/admin/settings" : "/profile")
              }
              className="hidden sm:flex items-center gap-2 px-3 py-2
              rounded-lg bg-slate-800 hover:bg-slate-700 text-sm transition cursor-pointer"
            >
              <User size={18} className="text-sky-400" />
              <span className="max-w-32 truncate">
                {user.fullName || user.email}
              </span>
            </button>

            {isAdmin() && (
              <button
                onClick={() => navigate("/admin")}
                className="flex items-center gap-2 px-3 py-2
                rounded-lg bg-sky-800 hover:bg-sky-900 text-sm transition cursor-pointer"
              >
                <Shield size={18} />
                <span className="hidden sm:inline">Admin</span>
              </button>
            )}

            <button
              onClick={handleLogout}
              className="flex items-center gap-4 px-4 py-2
              rounded-lg bg-red-600 hover:bg-red-700 text-sm transition cursor-pointer"
            >
              <span className="hidden sm:inline">Logout</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
