
import React from "react";
import { ArrowRight } from "lucide-react";
import heroImage from "../images/mainbg2.png";

const MobileOfferBanner = () => {
  return (
    <section className="w-full px-3 py-2 ">
      <div className="group relative isolate h-[150px] sm:h-[200px] md:h-[250px] w-full overflow-hidden rounded-[18px] bg-white  shadow-[0_5px_15px_rgba(91,51,28,0.12)]">

        {/* Background product image */}
        <img
          src={heroImage}
          alt="Luxury blue and gold decorative clock collection"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[65%_55%] transition-transform duration-700 group-hover:scale-[1.04] rounded-[18px] p-1/2"
        />

        {/* Soft overlay for readable text */}
        {/* <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#fff0e4] via-[#f9e4d5]/95 via-25% to-transparent" /> */}

        {/* Content */}
        <div className="relative z-10 flex h-full w-[67%] flex-col items-start justify-center pl-3 sm:pl-4">

          <span className="mb-1 text-[9px] font-semibold tracking-wide text-[var(--ss-primary-color)]">
            Special Offer
          </span>

          <h2 className="m-0 whitespace-nowrap font-['Fraunces',serif] text-[19px] font-bold leading-none text-[#21111c]">
            Up to 30% Off
          </h2>

          <p className="mt-1.5 whitespace-nowrap text-[8px] font-medium text-[#65534b]">
            On selected home essentials
          </p>

          <button
            type="button"
            onClick={() => {
              window.location.href = "/category";
            }}
            className="mt-2 flex items-center gap-2 rounded-full bg-white py-1 pl-3 pr-1 text-[9px] font-bold text-[var(--ss-primary-color)] shadow-[0_3px_8px_rgba(100,50,20,0.10)] transition-all duration-300 hover:gap-3 hover:shadow-md"
          >
            Shop Now
            <span className="flex h-[19px] w-[19px] items-center justify-center rounded-full bg-[var(--ss-primary-color)] text-white">
              <ArrowRight size={11} strokeWidth={2.5} />
            </span>
          </button>
        </div>

        {/* Discount badge */}
        <div className="absolute bottom-2 right-2 flex h-[47px] w-[47px] flex-col items-center justify-center rounded-full border border-white/80 bg-white/90 shadow-[0_4px_12px_rgba(66,40,25,0.12)] backdrop-blur-sm">
          <span className="text-[17px] font-extrabold leading-none text-[var(--ss-primary-color)]">
            30%
          </span>
          <span className="mt-0.5 text-[8px] font-bold leading-none text-[#a65a38]">
            OFF
          </span>
        </div>

        {/* 3D glossy highlight */}
        <div className="pointer-events-none absolute inset-0 rounded-[18px] border border-white/60" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/80" />
      </div>
    </section>
  );
};

export default MobileOfferBanner;
