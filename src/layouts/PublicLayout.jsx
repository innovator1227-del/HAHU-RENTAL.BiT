import React from "react";
import { Outlet } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";

const PublicLayout = () => {
  return (
    <div
      id="top"
      className="min-h-screen bg-slate-950 text-white flex flex-col"
    >
      <Header showSidebarToggle={false} />

      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
};

export default PublicLayout;
