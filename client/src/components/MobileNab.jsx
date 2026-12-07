
import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Home,
  LayoutGrid,
  Heart,
  Search,
  UserRound,
} from "lucide-react";

const navItems = [
  { name: "Home", icon: Home, path: "/" },
  { name: "Category", icon: LayoutGrid, path: "/category" },
  { name: "Wishlist", icon: Heart, path: "/wishlist" },
  { name: "Search", icon: Search, path: "/products" },
  { name: "Profile", icon: UserRound, path: "/profile" },
];

const MobileNav = () => {
  const [showNav, setShowNav] = useState(true);

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const difference = currentScrollY - lastScrollY;

      if (currentScrollY <= 30) {
        setShowNav(true);
      } else if (difference > 5) {
        // Scroll down: hide navbar
        setShowNav(false);
      } else if (difference < -5) {
        // Scroll up: show navbar
        setShowNav(true);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <nav
      aria-label="Mobile navigation"
      className={`
        fixed bottom-1 left-3 right-3 z-[9999]
        flex items-center justify-around
        rounded-full border-0
        bg-[var(--ss-bg2-color)]
        px-1.5 py-1
        shadow-[5px_6px_14px_rgba(33,17,28,0.13),-4px_-4px_12px_rgba(255,255,255,0.85),inset_0_1px_2px_rgba(255,255,255,0.9)]
        backdrop-blur-xl
        transition-transform duration-300 ease-in-out
        ${
          showNav
            ? "translate-y-0 opacity-100"
            : "translate-y-[150%] opacity-0 pointer-events-none"
        }
      `}
      style={{
        paddingBottom: "calc(0.25rem + env(safe-area-inset-bottom))",
      }}
    >
      {navItems.map(({ name, icon: Icon, path }) => (
        <NavLink
          key={name}
          to={path}
          end={path === "/"}
          className={({ isActive }) =>
            `relative flex min-w-0 flex-1 flex-col
            items-center justify-center gap-1
            rounded-full py-1.5
            transition-colors duration-200
            ${
              isActive
                ? "text-[var(--ss-primary-color)]"
                : "text-[var(--ss-placeholder-color)] hover:text-[var(--ss-primary-color)]"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <span className="relative flex h-7 items-center justify-center">
                <Icon
                  size={21}
                  strokeWidth={isActive ? 2.4 : 1.8}
                  className="shrink-0 transition-all duration-200"
                />

                {name === "Wishlist" && (
                  <span
                    className="
                      absolute -right-2 -top-1.5
                      flex h-3.5 min-w-3.5 items-center justify-center
                      rounded-full
                      bg-[var(--ss-primary-color)]
                      px-1 text-[9px] font-bold text-white
                      shadow-[1px_2px_3px_rgba(33,17,28,0.20)]
                    "
                  >
                    2
                  </span>
                )}
              </span>

              <span
                className={`
                  whitespace-nowrap text-[10px] leading-none
                  transition-all duration-200
                  ${isActive ? "font-bold" : "font-medium"}
                `}
                style={{ fontFamily: "Outfit, sans-serif" }}
              >
                {name}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};

export default MobileNav;
