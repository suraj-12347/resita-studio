
import React from "react";
import { Outlet } from "react-router-dom";
import MobileNav from "../components/MobileNab";

export default function Mobile() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[var(--ss-bg-color)] to-[var(--ss-bg2-color)] pb-10 md:pb-20">
      <MobileNav />

      <main className="min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
