import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Car,
  Users,
  BookOpen,
  Settings,
  BarChart3,
  CreditCard,
} from "lucide-react";
import Logo from "../assets/Car.png";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/cars", label: "Manage Cars", icon: Car },
  { to: "/admin/bookings", label: "Bookings", icon: BookOpen },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/reports", label: "Reports & Payments", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

const AdminSidebar = ({ isOpen }) => {
  return (
    <aside
      className={`fixed top-0 bottom-0 left-0 z-50
      flex flex-col bg-slate-900 border-r border-slate-800
      text-white transition-all duration-300 overflow-hidden
      ${isOpen ? "w-64" : "w-20"}`}
    >
      {/* Brand / Logo */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-sky-800 flex items-center justify-center text-white font-bold shrink-0">
            A
          </div>
          {isOpen && <span className="font-semibold text-sm">Admin Panel</span>}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 min-h-0 overflow-y-auto sidebar-scrollbar px-2 py-4">
        <div className="space-y-1">
          {navItems.map((item) => {
            const NavIcon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={!isOpen ? item.label : undefined}
                className={({ isActive }) =>
                  `flex items-center rounded-xl py-3 text-sm font-medium
                  transition-all duration-200
                  ${isOpen ? "gap-3 px-3 justify-start" : "justify-center px-2"}
                  ${
                    isActive
                      ? "bg-sky-500/10 text-sky-400 border border-sky-500/20"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <NavIcon size={20} className="shrink-0" />

                {isOpen && (
                  <span className="truncate text-sm">{item.label}</span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Payment Gateway Information */}
        {isOpen && (
          <div
            className="mx-1 mt-6 rounded-xl border border-slate-800
            bg-slate-950/60 p-3 text-xs text-slate-400"
          >
            <div
              className="flex items-center gap-2 text-slate-300
              font-medium mb-2"
            >
              <CreditCard size={16} className="text-emerald-400" />
              Payment Gateway
            </div>

            <p className="leading-relaxed">
              Chapa server-side verification active.
            </p>
          </div>
        )}
      </nav>
    </aside>
  );
};

export default AdminSidebar;
