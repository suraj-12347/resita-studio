
import React from "react";
import { Search, X } from "lucide-react";

export default function Searchbar({
  value = "",
  onChange = () => {},
  onSearch,
  placeholder = "Search gifts, wall art, table decor...",
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch?.(value);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full"
      role="search"
    >
      <div className="flex w-full items-center gap-3 rounded-2xl border border-[#f0e4e8] bg-white px-3 py-2.5 shadow-[0_5px_20px_rgba(50,28,32,0.06)] transition-all duration-300 focus-within:border-[#c21865] focus-within:shadow-[0_6px_24px_rgba(194,24,101,0.10)] sm:gap-4 sm:px-5 sm:py-3.5">
        <Search
          size={21}
          className="shrink-0 text-[#c21865]"
        />

        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Search products"
          className="min-w-0 flex-1 bg-transparent text-sm text-[#321c20] outline-none placeholder:text-[#a79a9c] sm:text-base"
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear search"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#806e70] transition hover:bg-pink-50 hover:text-[#c21865]"
          >
            <X size={17} />
          </button>
        )}

        <button
          type="submit"
          className="shrink-0 rounded-xl bg-[#c21865] px-4 py-2 text-xs font-semibold text-white shadow-[0_3px_8px_rgba(194,24,101,0.2)] transition hover:bg-[#a81554] active:scale-95 sm:px-6 sm:py-2.5 sm:text-sm"
        >
          Search
        </button>
      </div>
    </form>
  );
}
