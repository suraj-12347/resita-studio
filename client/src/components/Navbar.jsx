import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  UserRound,
  ShoppingBag,
  X,
  Menu,
  Heart,
} from "lucide-react";

import { useShop } from "../context/ShopContext";
import { useAuth } from "../context/AuthContext";
import logo from "../images/logo.png";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Categories", href: "/categories" },
  { name: "Products", href: "/products" },
  { name: "My Orders", href: "/orders" },
  { name: "Our Story", href: "/#our-story" },
  { name: "Contact Us", href: "/#contact" },
];

export default function Navbar() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const { cartCount, wishlistCount } = useShop();
  const { user } = useAuth();

  const handleSearch = (e) => {
    e.preventDefault();
    const query = search.trim();
    if (!query) return;
    window.location.href = `/products?search=${encodeURIComponent(query)}`;
  };

  const closeMenu = () => setMobileOpen(false);

  const iconClass =
    "relative inline-flex h-10 w-9 shrink-0 items-center justify-center transition-colors hover:text-[var(--ss-primary-color)] sm:w-10";

  return (
    <header className="relative z-50 w-full bg-[var(--ss-bg2-color)] text-[var(--ss-font-color)] shadow-sm">
      <div className="grid h-[76px] grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-1 px-3 sm:h-[88px] sm:grid-cols-[1fr_auto_1fr] sm:gap-4 sm:px-[4.5%] md:h-[94px]">
        <div className="flex min-w-0 items-center justify-start">
          <button
            type="button"
            aria-label={searchOpen ? "Close search" : "Open search"}
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((prev) => !prev)}
            className={iconClass}
          >
            {searchOpen ? <X size={21} /> : <Search size={21} />}
          </button>
        </div>

        <Link
          to="/"
          aria-label="Resita Studio Home"
          className="flex min-w-0 items-center justify-center"
        >
          <img
            src={logo}
            alt="Resita Studio"
            className="block h-auto max-h-[43px] w-auto max-w-full object-contain sm:max-h-[55px] sm:max-w-[220px] md:max-h-[58px]"
          />
        </Link>

        <div className="flex min-w-0 items-center justify-end gap-0 sm:gap-2 md:gap-4">
          <Link
            to={user ? "/account" : "/login"}
            aria-label={user ? "My Account" : "Login or Register"}
            title={user ? "My Account" : "Login / Register"}
            className={iconClass}
            onClick={closeMenu}
          >
            <UserRound size={21} strokeWidth={1.3} />
          </Link>

          <Link
            to="/wishlist"
            aria-label={`Wishlist, ${wishlistCount} items`}
            className={iconClass}
          >
            <Heart size={21} strokeWidth={1.3} />
            {wishlistCount > 0 && (
              <span className="absolute right-0 top-0 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[var(--ss-primary-color)] px-1 text-[9px] font-semibold leading-none text-white">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label={`Shopping Bag, ${cartCount} items`}
            className={iconClass}
          >
            <ShoppingBag size={21} strokeWidth={1.3} />
            {cartCount > 0 && (
              <span className="absolute right-0 top-0 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[var(--ss-primary-color)] px-1 text-[9px] font-semibold leading-none text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={`${iconClass} md:hidden`}
          >
            {mobileOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form
          onSubmit={handleSearch}
          className="mx-auto mb-4 flex min-h-[var(--ss-main-height)] w-[92%] max-w-[760px] items-center rounded-[var(--ss-border-radius)] border border-[var(--ss-border-color)] focus-within:border-[var(--ss-focus-color)]"
        >
          <input
            type="search"
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search resin art, gifts, decor..."
            aria-label="Search products"
            className="h-[var(--ss-search-height)] min-w-0 flex-1 bg-transparent px-[var(--ss-spacing-l)] font-['Poppins',sans-serif] text-[13px] outline-none placeholder:text-[var(--ss-placeholder-color)]"
          />
          <button
            type="submit"
            aria-label="Search products"
            className="flex h-[var(--ss-search-height)] shrink-0 items-center justify-center px-[var(--ss-spacing-l)] hover:text-[var(--ss-primary-color)]"
          >
            <Search size={20} />
          </button>
        </form>
      )}

      <nav
        aria-label="Main navigation"
        className={`${
          mobileOpen ? "flex" : "hidden"
        } flex-col border-t border-[var(--ss-border-color)] px-5 pb-5 pt-3 md:flex md:flex-row md:items-center md:justify-center md:gap-5 md:border-0 md:px-4 md:pb-3 md:pt-0 lg:gap-[27px]`}
      >
        {navLinks.map((link) => (
          <Link
            to={link.href}
            key={link.name}
            onClick={closeMenu}
            className="flex min-h-[43px] items-center border-b border-[var(--ss-border-color)] font-['Poppins',sans-serif] text-[14px] font-normal tracking-[0.3px] text-[var(--ss-font-color)] no-underline transition-colors hover:text-[var(--ss-primary-color)] md:min-h-0 md:border-0 md:whitespace-nowrap"
          >
            {link.name}
          </Link>
        ))}
        {!user && (
          <div className="flex gap-4 border-b border-[var(--ss-border-color)] py-3 md:hidden">
            <Link to="/login" onClick={closeMenu} className="text-sm text-[var(--ss-primary-color)]">Login</Link>
            <Link to="/register" onClick={closeMenu} className="text-sm text-[var(--ss-primary-color)]">Create account</Link>
          </div>
        )}
      </nav>
    </header>
  );
}
