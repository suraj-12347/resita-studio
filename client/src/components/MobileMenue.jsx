
import React from "react";
import { Link, useLocation } from "react-router-dom";
import {
  X,
  Home,
  LayoutGrid,
  ShoppingBag,
  Heart,
  Package,
  UserRound,
  Tag,
  Gift,
  BookOpen,
  Phone,
  Info,
  ChevronRight,
  Droplets,
} from "lucide-react";

const menuSections = [
  {
    title: "SHOP",
    links: [
      { name: "Home", href: "/", icon: Home },
      { name: "Categories", href: "/categories", icon: LayoutGrid },
      { name: "All Products", href: "/products", icon: ShoppingBag },
      { name: "Custom Orders", href: "/custom-orders", icon: Gift },
      { name: "Special Offers", href: "/offers", icon: Tag },
      { name: "Workshops", href: "/workshops", icon: BookOpen },
    ],
  },
  {
    title: "MY ACCOUNT",
    links: [
      { name: "My Profile", href: "/account", icon: UserRound },
      { name: "My Orders", href: "/orders", icon: Package },
      { name: "My Wishlist", href: "/wishlist", icon: Heart },
    ],
  },
  {
    title: "ABOUT US",
    links: [
      { name: "Our Story", href: "/our-story", icon: Info },
      { name: "Contact Us", href: "/contact", icon: Phone },
    ],
  },
];

export default function MobileMenue({ open, onClose }) {
  const location = useLocation();

  return (
    <>
      {/* TRANSPARENT OVERLAY */}
      <button
        type="button"
        aria-label="Close navigation menu"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
        className={`
          fixed inset-0 z-[1000] bg-black/35 backdrop-blur-[2px]
          transition-opacity duration-300 md:hidden
          ${
            open
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0"
          }
        `}
      />

      {/* SLIDE-OUT DRAWER */}
      <aside
        id="mobile-navigation-drawer"
        role="dialog"
        aria-modal={open ? "true" : undefined}
        aria-label="Mobile navigation"
        aria-hidden={!open}
        className={`
          fixed left-0 top-0 z-[1001]
          flex h-[100dvh] w-[min(84vw,340px)] flex-col
          overflow-hidden rounded-r-[28px]
          bg-[var(--ss-bg2-color)]/95
          shadow-[10px_0_35px_rgba(33,17,28,0.18),inset_-1px_0_3px_rgba(255,255,255,0.5)]
          backdrop-blur-2xl
          transition-transform duration-300 ease-out
          md:hidden
          ${
            open
              ? "translate-x-0"
              : "-translate-x-full pointer-events-none"
          }
        `}
      >
        {/* HEADER */}
        <div className="flex shrink-0 items-center justify-between px-5 py-5">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-2 no-underline"
          >
            <Droplets
              size={29}
              strokeWidth={1.5}
              className="text-[var(--ss-primary-color)]"
            />

            <div>
              <p className="font-['Playfair_Display',serif] text-[23px] font-semibold leading-none text-[var(--ss-font-color)]">
                Resinora
              </p>
              <p className="mt-1 text-[9px] tracking-[3px] text-[var(--ss-primary-color)]">
                S T U D I O
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="
              flex h-10 w-10 items-center justify-center
              rounded-2xl bg-[var(--ss-bg-color)]/70
              text-[var(--ss-font-color)]
              shadow-[0_4px_12px_rgba(33,17,28,0.07)]
              transition hover:text-[var(--ss-primary-color)]
            "
          >
            <X size={21} />
          </button>
        </div>

        {/* WELCOME CARD */}
        <div className="
          mx-4 shrink-0 rounded-[22px]
          bg-[var(--ss-primary-color)]
          px-4 py-4 text-white
          shadow-[0_8px_18px_rgba(33,17,28,0.13)]
        ">
          <p className="font-['Poppins',sans-serif] text-[15px] font-semibold">
            Welcome to Resinora!
          </p>

          <p className="mt-1 text-[11px] leading-5 text-white/85">
            Handmade art, thoughtful gifts and beautiful creations.
          </p>

          <Link
            to="/products"
            onClick={onClose}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-white no-underline"
          >
            Explore Collection <ChevronRight size={15} />
          </Link>
        </div>

        {/* MENU LINKS */}
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-5">
          {menuSections.map((section) => (
            <div key={section.title} className="mb-5">
              <p className="
                mb-2 px-2
                font-['Poppins',sans-serif]
                text-[10px] font-semibold tracking-[1.8px]
                text-[var(--ss-placeholder-color)]
              ">
                {section.title}
              </p>

              <div className="
                overflow-hidden rounded-[20px]
                bg-[var(--ss-bg-color)]/60
                shadow-[0_5px_16px_rgba(33,17,28,0.045),inset_0_1px_2px_rgba(255,255,255,0.65)]
              ">
                {section.links.map(({ name, href, icon: Icon }) => {
                  const active =
                    location.pathname === href ||
                    (href !== "/" &&
                      location.pathname.startsWith(`${href}/`));

                  return (
                    <Link
                      key={name}
                      to={href}
                      onClick={onClose}
                      className={`
                        flex min-h-[49px] items-center gap-3 px-3
                        no-underline transition-colors
                        ${
                          active
                            ? "bg-[var(--ss-primary-color)]/10 text-[var(--ss-primary-color)]"
                            : "text-[var(--ss-font-color)] hover:bg-[var(--ss-primary-color)]/5"
                        }
                      `}
                    >
                      <Icon
                        size={19}
                        strokeWidth={active ? 2.2 : 1.7}
                        className="shrink-0"
                      />

                      <span className={`
                        flex-1 font-['Poppins',sans-serif] text-[12px]
                        ${active ? "font-semibold" : "font-medium"}
                      `}>
                        {name}
                      </span>

                      <ChevronRight
                        size={16}
                        className="text-[var(--ss-placeholder-color)]"
                      />
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          <p className="px-2 text-center font-['Poppins',sans-serif] text-[10px] text-[var(--ss-placeholder-color)]">
            Made with love, crafted to last.
          </p>
        </div>
      </aside>
    </>
  );
}
