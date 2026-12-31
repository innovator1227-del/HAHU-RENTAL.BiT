import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import UserSidebar from "../components/UserSidebar";

const UserLayout = () => {
  const [isOpen, setIsOpen] = useState(() =>
    typeof window === "undefined" ? false : window.innerWidth >= 1024,
  );

  React.useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const syncSidebar = (event) => setIsOpen(event.matches);

    syncSidebar(desktopQuery);
    desktopQuery.addEventListener("change", syncSidebar);
    return () => desktopQuery.removeEventListener("change", syncSidebar);
  }, []);

  return (
    <div className="bg-slate-950 min-h-screen text-white flex flex-col">
      <Header
        toggleSidebar={() => setIsOpen((prev) => !prev)}
        closeSidebar={() => setIsOpen(false)}
      />
      <div className="flex flex-1 min-h-0">
        <UserSidebar isOpen={isOpen} />
        <div
          className={`flex-1 min-w-0 flex flex-col transition-all duration-300 ${
            isOpen ? "md:ml-64" : "md:ml-20"
          }`}
        >
          <main className="flex-1 p-4 md:p-6">
            <Outlet />
          </main>
          <footer className="border-t border-slate-800 bg-slate-950 text-slate-500 text-center py-8 text-sm">
            © {new Date().getFullYear()} HAHU Rentals. All rights reserved.
          </footer>
        </div>
      </div>
    </div>
  );
};

export default UserLayout;
