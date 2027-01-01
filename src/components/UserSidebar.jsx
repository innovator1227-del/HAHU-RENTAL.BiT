import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Car,
  CalendarDays,
  Clock,
  History,
  Heart,
  Wallet,
  MessageCircle,
  User,
  Settings,
  Package,
  MoreHorizontal,
  ChevronDown,
} from "lucide-react";

import Logo from "../assets/Image4.jpeg";

const menuItems = [
  { to: "/main", label: "Dashboard", icon: LayoutDashboard },
  { to: "/booking", label: "My Booking", icon: CalendarDays },
  { to: "/history", label: "History", icon: History },
  { to: "/cars", label: "Cars", icon: Car },
  { to: "/subitem", label: "Sub-item", icon: Clock },
  { to: "/active", label: "Active", icon: Car },
  { to: "/favorite", label: "Favorites", icon: Heart },
  { to: "/wallet", label: "Wallet", icon: Wallet },
  { to: "/support", label: "Support", icon: MessageCircle },
  { to: "/packages", label: "Packages", icon: Package },
];

const UserSidebar = ({ isOpen }) => {
  const [openDropdown, setOpenDropdown] = useState(false);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 h-11 px-3 rounded-lg transition-colors duration-200
    ${isActive ? "bg-sky-600/20 text-sky-400" : "text-slate-300 hover:bg-slate-800 hover:text-white"}
    ${!isOpen ? "justify-center" : ""}`;

  return (
    <aside
      className={`fixed top-0 left-0 bottom-0 z-50
      bg-slate-900 border-r border-slate-800
      overflow-hidden transition-all duration-300
      ${isOpen ? "w-64" : "w-20"}`}
    >
      {/* Logo and Brand */}
      <div className="h-20 flex items-center px-4 border-b border-slate-800">
        <img
          src={Logo}
          alt="HAHU Rentals"
          className="w-12 h-12 object-contain shrink-0
            rounded-xl bg-white p-1.5 shadow-lg
            shadow-sky-500/20"
        />
        <div
          className={`ml-3 whitespace-nowrap overflow-hidden transition-all duration-200
          ${isOpen ? "opacity-100 w-auto" : "opacity-0 w-0 ml-0"}`}
        >
          <h1 className="font-bold text-base text-white tracking-wide">
            HAHU Rentals
          </h1>
          <p className="text-[10px] text-slate-400">Car Rental Management</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="h-[calc(100%-4rem)] overflow-y-auto px-2 py-4 space-y-1">
        {isOpen && (
          <p className="px-3 pb-2 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">
            Main Menu
          </p>
        )}

        {menuItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={!isOpen ? label : undefined}
            className={linkClass}
          >
            <Icon size={20} strokeWidth={1.8} className="shrink-0" />

            {isOpen && (
              <span className="text-sm font-medium whitespace-nowrap">
                {label}
              </span>
            )}
          </NavLink>
        ))}

        {/* More Dropdown */}
        <div>
          <button
            type="button"
            onClick={() => setOpenDropdown((prev) => !prev)}
            title={!isOpen ? "More" : undefined}
            className={`w-full h-11 flex items-center gap-3 px-3 rounded-lg
            text-slate-300 hover:bg-slate-800 hover:text-white transition
            ${!isOpen ? "justify-center" : ""}`}
          >
            <MoreHorizontal size={20} strokeWidth={1.8} />

            {isOpen && (
              <>
                <span className="flex-1 text-left text-sm font-medium">
                  More
                </span>
                <ChevronDown
                  size={18}
                  className={`transition-transform ${
                    openDropdown ? "rotate-180" : ""
                  }`}
                />
              </>
            )}
          </button>

          {isOpen && (
            <nav
              className={`ml-8 h-full overflow-y-auto sidebar-scrollbar
              transition-all duration-300
              ${openDropdown ? "max-h-28 opacity-100 mt-1" : "max-h-0 opacity-0"}`}
            >
              <NavLink to="/profile" className={linkClass}>
                <User size={20} />
                <span className="text-sm">Profile</span>
              </NavLink>

              <NavLink to="/settings" className={linkClass}>
                <Settings size={20} />
                <span className="text-sm">Settings</span>
              </NavLink>
            </nav>
          )}
        </div>
      </nav>
    </aside>
  );
};

export default UserSidebar;
