import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import UserSidebar from "../components/UserSidebar";
import Footer from "../components/Footer";

const UserLayout = () => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-slate-950 min-h-screen text-white flex flex-col">
      <Header
        toggleSidebar={() => setIsOpen((prev) => !prev)}
        closeSidebar={() => setIsOpen(false)}
      />
      <div className="flex flex-1 min-h-0">
        <UserSidebar isOpen={isOpen} />
        <main className="flex-1 min-w-0 p-4 md:p-6 transition-all duration-300">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default UserLayout;
