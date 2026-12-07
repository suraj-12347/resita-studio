
import React from "react";
import { Search } from "lucide-react";

const SearchBar = () => {
  return (
    <div className="w-full px-3 pb-2">
      <div className="flex w-full items-center gap-3">

        {/* Search Input */}
        <input
          type="search"
          placeholder="Search handmade creations..."
          aria-label="Search products"
          className="
            h-[58px] w-full min-w-0
            rounded-full border border-white
            bg-[var(--ss-bg-color)]
            px-5
            text-sm text-[var(--ss-font-color)]
            outline-none
            placeholder:text-[var(--ss-placeholder-color)]
            shadow-[6px_7px_14px_rgba(33,17,28,0.12),-5px_-5px_12px_rgba(255,255,255,0.85),inset_0_1px_2px_rgba(255,255,255,0.9)]
            transition-all duration-300
            focus:shadow-[inset_4px_4px_8px_rgba(33,17,28,0.10),inset_-4px_-4px_8px_rgba(255,255,255,0.8)]
            sm:text-base
          "
        />

        {/* Separate Search Button */}
        <button
          type="button"
          aria-label="Search"
          className="
            flex h-[58px] w-[58px] shrink-0
            items-center justify-center
            rounded-full border border-white
            bg-[var(--ss-bg-color)]
            text-[var(--ss-primary-color)]
            shadow-[5px_6px_12px_rgba(33,17,28,0.13),-4px_-4px_10px_rgba(255,255,255,0.85)]
            transition-all duration-200
            hover:text-[var(--ss-font-color)]
            active:translate-y-[1px]
            active:shadow-[inset_3px_3px_6px_rgba(33,17,28,0.12),inset_-3px_-3px_6px_rgba(255,255,255,0.8)]
          "
        >
          <Search size={22} strokeWidth={2} />
        </button>

      </div>
    </div>
  );
};

export default SearchBar;
