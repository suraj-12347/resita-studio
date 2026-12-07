
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Menu,
  Bell,
  ShoppingBag,
  X,
  Droplets,
  Package,
  Tag,
} from "lucide-react";

import MobileMenue from "./MobileMenue";

export default function MobileHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const notifications = [
    {
      id: 1,
      title: "New Creations",
      message: "Explore our latest handmade resin art.",
      icon: Package,
    },
    {
      id: 2,
      title: "Special Offers",
      message: "Discover our latest offers and collections.",
      icon: Tag,
    },
  ];

  // Soft 3D phone-style button
  const button3D = `
    relative flex h-11 w-11 shrink-0 items-center justify-center
    rounded-[17px]
    bg-[var(--ss-bg2-color)]
    text-[var(--ss-font-color)]
    shadow-[4px_5px_10px_rgba(33,17,28,0.10),-3px_-3px_8px_rgba(255,255,255,0.75),inset_0_1px_1px_rgba(255,255,255,0.65)]
    transition-[box-shadow,transform,color] duration-200 ease-out
    active:translate-y-[1px]
    active:shadow-[inset_2px_3px_6px_rgba(33,17,28,0.10),inset_-2px_-2px_5px_rgba(255,255,255,0.65)]
    hover:text-[var(--ss-primary-color)]
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-[var(--ss-primary-color)]/30
  `;

  return (
    <>
      <header className="sticky top-0 z-[900] w-full bg-transparent ">
        <div className="grid h-[80px] w-full grid-cols-[1fr_auto_1fr] items-center px-4 sm:px-6">

          {/* LEFT: MENU */}
          <div className="flex justify-start">
            <button
              type="button"
              aria-label="Open menu"
              aria-controls="mobile-navigation-drawer"
              aria-expanded={menuOpen}
              onClick={() => {
                setNotificationsOpen(false);
                setMenuOpen(true);
              }}
              className={button3D}
            >
              <Menu size={28} strokeWidth={1.7} />
            </button>
          </div>

          {/* CENTER: LOGO - SLIGHTLY LEFT */}
       

<Link
  to="/"
  aria-label="Resinora Studio Home"
  className="
    relative left-[-30px] sm:left-[-7px]
    flex min-w-0 items-center justify-center
    gap-1.5 whitespace-nowrap no-underline
  "
>
  <Droplets
    size={35}
    strokeWidth={1.55}
    className="
      shrink-0 text-[var(--ss-primary-color)]
      drop-shadow-[2px_3px_2px_rgba(33,17,28,0.20)]
    "
  />

  <div className="flex min-w-0 flex-col">
    <span
      className="
        font-['Playfair_Display',serif]
        text-[27px] sm:text-[29px]
        font-semibold leading-none tracking-tight
        text-[var(--ss-font-color)]
        [text-shadow:1px_1px_0_rgba(255,255,255,0.8),2px_3px_3px_rgba(33,17,28,0.20)]
      "
    >
      Resinora
    </span>

    <span
      className="
        mt-1 text-center text-[10px]
        tracking-[3.5px]
        text-[var(--ss-primary-color)]
        [text-shadow:1px_1px_0_rgba(255,255,255,0.75),1px_2px_2px_rgba(33,17,28,0.18)]
      "
    >
      STUDIO
    </span>
  </div>
</Link>



          {/* RIGHT: NOTIFICATIONS + CART */}
          <div className="flex items-center justify-end gap-2">
            {/* Notifications */}
            <button
              type="button"
              aria-label="Toggle notifications"
              aria-expanded={notificationsOpen}
              onClick={() => setNotificationsOpen((prev) => !prev)}
              className={button3D}
            >
              {notificationsOpen ? (
                <X size={21} strokeWidth={1.8} />
              ) : (
                <Bell size={21} strokeWidth={1.7} />
              )}

              {!notificationsOpen && (
                <span
                  className="
                    absolute right-[3px] top-[3px]
                    flex h-[16px] min-w-[16px] items-center justify-center
                    rounded-full
                    bg-[var(--ss-primary-color)]
                    px-1 text-[9px] font-bold text-white
                    shadow-[0_2px_4px_rgba(33,17,28,0.18)]
                  "
                >
                  2
                </span>
              )}
            </button>

            {/* Cart */}
            <Link
              to="/cart"
              aria-label="Shopping cart"
              className={button3D}
            >
              <ShoppingBag size={21} strokeWidth={1.7} />
            </Link>
          </div>
        </div>

        {/* NOTIFICATION OVERLAY + PANEL */}
        {notificationsOpen && (
          <>
            <button
              type="button"
              aria-label="Close notifications"
              onClick={() => setNotificationsOpen(false)}
              className="fixed inset-0 z-[910] h-dvh w-full cursor-default bg-black/[0.08]"
            />

            <div
              className="
                absolute right-3 top-[70px] z-[920]
                w-[min(90vw,330px)] overflow-hidden
                rounded-[20px]
                bg-[var(--ss-bg2-color)]/95
                shadow-[0_8px_18px_rgba(33,17,28,0.12),inset_0_1px_1px_rgba(255,255,255,0.8)]
                backdrop-blur-xl
              "
            >
              <div className="px-4 py-3">
                <h3 className="font-['Poppins',sans-serif] text-sm font-semibold text-[var(--ss-font-color)]">
                  Notifications
                </h3>

                <p className="mt-1 text-[10px] text-[var(--ss-placeholder-color)]">
                  Updates from Resinora Studio
                </p>
              </div>

              {notifications.map(({ id, title, message, icon: Icon }) => (
                <div
                  key={id}
                  className="
                    flex gap-3 px-4 py-3
                    transition-colors duration-200
                    hover:bg-[var(--ss-primary-color)]/[0.04]
                  "
                >
                  <span
                    className="
                      flex h-9 w-9 shrink-0 items-center justify-center
                      rounded-xl
                      bg-[var(--ss-primary-color)]/10
                      text-[var(--ss-primary-color)]
                    "
                  >
                    <Icon size={18} strokeWidth={1.7} />
                  </span>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[var(--ss-font-color)]">
                      {title}
                    </p>

                    <p className="mt-1 text-[11px] leading-5 text-[var(--ss-placeholder-color)]">
                      {message}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </header>

      {/* MOBILE NAVIGATION DRAWER */}
      <MobileMenue
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />
    </>
  );
}
