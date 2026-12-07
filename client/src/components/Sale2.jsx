
import React from "react";
import { ArrowRight } from "lucide-react";
import heroImage from "../images/mainbg2.png";

const MobileOfferBanner = () => {
  return (
    <section className="w-full ">
      <div
        className="
          group relative isolate mx-auto
           w-full overflow-hidden 
          bg-white
         
          transition-shadow duration-300
          hover:shadow-[0_10px_28px_rgba(91,51,28,0.16)]
          h-[90vh]
         
        "
      >
        {/* Background Image */}
        <img
          src={heroImage}
          alt="Luxury blue and gold decorative clock collection"
          className="
            absolute inset-0 -z-20
            h-full w-full object-cover
            object-[65%_55%]
            object-bottom
            transition-transform duration-700
            group-hover:scale-[1.03]
          "
        />

        {/* Responsive Overlay */}
        {/* <div
          className="
            pointer-events-none absolute inset-0 -z-10
            bg-gradient-to-r
            from-[#fff7ef]/95
            via-[#fff0e4]/75
            via-45%
            to-transparent
            md:via-40%
            lg:via-35%
          "
        /> */}

        {/* Content */}
        <div
          className="
            relative z-10 flex h-full
            w-[72%] flex-col items-start justify-center
            pl-4
            sm:w-[65%] sm:pl-6
            md:w-[60%] md:pl-8
            lg:w-[55%] lg:pl-12
            xl:w-[50%] xl:pl-16
          "
        >
          <span
            className="
              mb-1.5 font-semibold tracking-[0.12em]
              text-[var(--ss-primary-color)]
              text-[9px]
              sm:text-[11px]
              md:mb-3 md:text-xs
              lg:text-sm
            "
          >
            SPECIAL OFFER
          </span>

          <h2
            className="
              m-0 whitespace-nowrap
              font-['Fraunces',serif] font-bold
              leading-[1.08] tracking-tight
              text-[#21111c]
              text-[19px]
              sm:text-[27px]
              md:text-[34px]
              lg:text-[42px]
              xl:text-[48px]
              2xl:text-[54px]
            "
          >
            Up to 30% Off
          </h2>

          <p
            className="
              mt-2 max-w-full
              font-medium text-[#65534b]
              text-[8px]
              sm:text-[11px]
              md:mt-3 md:text-sm
              lg:text-base
            "
          >
            On selected home essentials
          </p>

          {/* Shop Button */}
          <button
            type="button"
            onClick={() => {
              window.location.href = "/categories";
            }}
            className="
              mt-3 flex items-center gap-2
              rounded-full bg-white
              py-1 pl-3 pr-1
              font-bold text-[var(--ss-primary-color)]
              text-[9px]
              shadow-[0_3px_10px_rgba(100,50,20,0.12)]
              transition-all duration-300
              hover:gap-3 hover:shadow-md
              sm:mt-4 sm:py-1.5 sm:pl-4 sm:text-xs
              md:mt-5 md:gap-3 md:py-2 md:pl-5 md:pr-2
              md:text-sm
              lg:mt-6 lg:py-2.5 lg:pl-6
            "
          >
            Shop Now

            <span
              className="
                flex h-[19px] w-[19px] shrink-0
                items-center justify-center
                rounded-full bg-[var(--ss-primary-color)]
                text-white
                sm:h-6 sm:w-6
                md:h-8 md:w-8
                lg:h-9 lg:w-9
              "
            >
              <ArrowRight
                className="h-[11px] w-[11px] sm:h-4 sm:w-4 md:h-5 md:w-5"
                strokeWidth={2.5}
              />
            </span>
          </button>
        </div>

        {/* Discount Badge */}
        <div
          className="
            absolute bottom-2 right-2
            flex h-[47px] w-[47px] flex-col
            items-center justify-center
            rounded-full border border-white/80
            bg-white/90 shadow-[0_4px_12px_rgba(66,40,25,0.12)]
            backdrop-blur-sm
            sm:bottom-4 sm:right-4 sm:h-[62px] sm:w-[62px]
            md:bottom-5 md:right-5 md:h-[76px] md:w-[76px]
            lg:bottom-7 lg:right-8 lg:h-[88px] lg:w-[88px]
            xl:bottom-8 xl:right-10 xl:h-[96px] xl:w-[96px]
          "
        >
          <span
            className="
              font-extrabold leading-none
              text-[var(--ss-primary-color)]
              text-[17px]
              sm:text-[22px]
              md:text-[27px]
              lg:text-[31px]
              xl:text-[34px]
            "
          >
            30%
          </span>

          <span
            className="
              mt-0.5 font-bold leading-none text-[#a65a38]
              text-[8px]
              sm:text-[10px]
              md:text-xs
              lg:text-sm
            "
          >
            OFF
          </span>
        </div>

        {/* Glossy 3D Finish */}
        {/* <div className="pointer-events-none absolute inset-0  border border-white/60" />

        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/80" /> */}
      </div>
    </section>
  );
};

export default MobileOfferBanner;
