import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import AdminSidebar from "../components/AdminSidebar";

const AdminLayout = () => {
  const [isOpen, setIsOpen] = useState(
    () => typeof window !== "undefined" && window.innerWidth >= 1024,
  );

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");

    const syncSidebar = (event) => setIsOpen(event.matches);

    desktopQuery.addEventListener("change", syncSidebar);

    return () => {
      desktopQuery.removeEventListener("change", syncSidebar);
    };
  }, []);

  return (
    <div id="top" className="min-h-screen bg-slate-950 text-white">
      {/* Fixed Admin Sidebar */}
      <AdminSidebar
        isOpen={isOpen}
        toggleSidebar={() => setIsOpen((prev) => !prev)}
      />

      {/* Main Content Area */}
      <div
        className={`min-h-screen flex flex-col transition-all duration-300 ${
          isOpen ? "lg:ml-64" : "lg:ml-20"
        }`}
      >
        {/* Header */}
        <Header
          toggleSidebar={() => setIsOpen((prev) => !prev)}
          closeSidebar={() => setIsOpen(false)}
        />

        {/* Page Content */}
        <main className="flex-1 min-w-0 p-4 md:p-6">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800 bg-slate-950 text-slate-500 text-center py-6 text-sm">
          © {new Date().getFullYear()} HAHU Rentals. All rights reserved.
        </footer>
      </div>
    </div>
  );
};

export default AdminLayout;
