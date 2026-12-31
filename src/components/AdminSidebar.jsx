import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Car,
  Users,
  BookOpen,
  Settings,
  BarChart3,
  CreditCard,
  Menu,
} from "lucide-react";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/cars", label: "Manage Cars", icon: Car },
  { to: "/admin/bookings", label: "Bookings", icon: BookOpen },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/reports", label: "Reports & Payments", icon: BarChart3 },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

const AdminSidebar = ({ isOpen, toggleSidebar }) => {
  return (
    <aside
      className={`fixed top-16 bottom-0 left-0 z-40 bg-slate-900 border-r border-slate-800 text-white transition-all duration-300 overflow-hidden ${
        isOpen ? "w-64" : "w-0 md:w-20"
      }`}
    >
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold shrink-0">
            A
          </div>
          {isOpen && <span className="font-semibold text-sm">Admin Panel</span>}
        </div>
      </div>

      <nav className="mt-4 px-2 space-y-1">
        {navItems.map((item) => {
          const NavIcon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600/20 text-blue-300 border border-blue-500/30"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <NavIcon size={18} className="shrink-0" />
              {isOpen && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}

        {isOpen && (
          <div className="mx-2 mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-400">
            <div className="flex items-center gap-2 text-slate-300 font-medium mb-1">
              <CreditCard size={14} className="text-emerald-400" />
              Payment Gateway
            </div>
            Chapa server-side verification active.
          </div>
        )}
      </nav>
    </aside>
  );
};

export default AdminSidebar;
