
import { useState, useEffect } from "react";
import { ArrowUpRight, Tag } from "lucide-react";

import img1 from "../images/hero1.png";
import img2 from "../images/hero2.png";
import img3 from "../images/hero3.png";
import img4 from "../images/hero4.jpg";

const slides = [
  {
    image: img1,
    eyebrow: "LIMITED TIME OFFER",
    title: "Little Things,",
    accent: "Lovely Prices.",
    description:
      "Shop handcrafted resin art at special sale prices. Find your favourite pieces before the offer ends.",
    offer: "UP TO 30% OFF",
    button: "Shop Sale",
    link: "/products",
  },
  {
    image: img2,
    eyebrow: "SPECIAL DEALS ON HANDMADE ART",
    title: "Made By Hand,",
    accent: "Priced For You.",
    description:
      "Discover beautiful resin jewellery and unique keepsakes at prices you'll love.",
    offer: "SALE IS ON",
    button: "Explore Deals",
    link: "/categories/resin-art",
  },
  {
    image: img3,
    eyebrow: "BEAUTY MEETS SAVINGS",
    title: "Art You Love,",
    accent: "Deals You Don't.",
    description:
      "Bring home artistic resin creations for less. Shop special prices on selected favourites.",
    offer: "SPECIAL PRICES",
    button: "Shop Collection",
    link: "/categories",
  },
  {
    image: img4,
    eyebrow: "MAKE EVERY GIFT SPECIAL",
    title: "More Love,",
    accent: "Less Spending.",
    description:
      "Surprise someone special with personalised handmade gifts and discover our latest offers.",
    offer: "GIFTING SALE",
    button: "Shop Gifts",
    link: "/custom-orders",
  },
];

export default function Hero() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="w-full bg-transparent px-3 pb-2 sm:px-5 sm:pb-4 md:px-6 md:pb-5 lg:px-6">
      <div
        className="
          relative mx-auto w-full max-w-[1500px]
          overflow-hidden
          rounded-[19px] sm:rounded-[24px]
          md:rounded-[30px] lg:rounded-[34px]
          shadow-[0_6px_18px_rgba(33,17,28,0.10)]
          h-[220px] md:h-full
        "
      >
        {/* SLIDES */}
        {slides.map((slide, index) => (
          <div
            key={slide.eyebrow}
            aria-hidden={index !== current}
            className={`
              absolute inset-0
              transition-opacity duration-700
              ${
                index === current
                  ? "z-10 opacity-100"
                  : "pointer-events-none z-0 opacity-0"
              }
            `}
          >
            {/* Background Image */}
            <img
              src={slide.image}
              alt={slide.eyebrow}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />

            {/* Image Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" />

            {/* Content */}
            <div
              className="
                relative flex h-full items-center
                px-5 py-5

                sm:px-8 sm:py-8
                md:px-10 md:py-10
                lg:px-16 lg:py-12
              "
            >
              <div
                className="
                  w-full max-w-[430px] text-white
                  sm:max-w-[390px]
                  md:max-w-[460px]
                  lg:max-w-[500px]
                "
              >
                {/* EYEBROW */}
                <span
                  className="
                    mb-2 inline-flex max-w-full items-center gap-1
                    rounded-full bg-white/[0.13]
                    px-2 py-1
                    font-['Poppins',sans-serif]
                    text-[7px] font-medium tracking-[0.7px]
                    shadow-[0_2px_6px_rgba(0,0,0,0.12),inset_0_1px_1px_rgba(255,255,255,0.25)]
                    backdrop-blur-md

                    sm:mb-3 sm:gap-1.5 sm:px-3 sm:py-1.5
                    sm:text-[9px] sm:tracking-[1px]

                    md:text-[10px] md:tracking-[1.2px]
                  "
                >
                  <Tag size={10} className="shrink-0 sm:h-3 sm:w-3" />
                  <span className="truncate">{slide.eyebrow}</span>
                </span>

                {/* HEADING */}
                <h1
                  className="
                    font-['Poppins',sans-serif]
                    text-[22px] font-semibold
                    leading-[1.15] tracking-tight

                    sm:text-3xl
                    md:text-4xl
                    lg:text-5xl
                  "
                >
                  {slide.title}

                  <span className="mt-0.5 block font-medium text-[#ff8cba] sm:mt-1">
                    {slide.accent}
                  </span>
                </h1>

                {/* DESCRIPTION */}
                <p
                  className="
                    mt-2 max-w-[250px]
                    font-['Poppins',sans-serif]
                    text-[9px] leading-[1.55] text-white/90

                    sm:mt-3 sm:max-w-[310px]
                    sm:text-xs sm:leading-5

                    md:mt-4 md:max-w-[350px]
                    md:text-sm md:leading-6
                  "
                >
                  {slide.description}
                </p>

                {/* OFFER */}
                <div
                  className="
                    mt-2 inline-flex items-center rounded-full
                    bg-white/[0.13] px-2.5 py-1
                    font-['Poppins',sans-serif]
                    text-[8px] font-semibold tracking-wide text-white
                    shadow-[0_2px_6px_rgba(0,0,0,0.12),inset_0_1px_1px_rgba(255,255,255,0.22)]
                    backdrop-blur-md

                    sm:mt-4 sm:px-3 sm:py-1.5 sm:text-[10px]
                    md:mt-5 md:text-xs
                  "
                >
                  {slide.offer}
                </div>

                {/* CTA BUTTON */}
                <div>
                  <a
                    href={slide.link}
                    tabIndex={index === current ? 0 : -1}
                    className="
                      mt-2.5 inline-flex items-center gap-1.5
                      rounded-full
                      bg-[var(--ss-primary-color)]
                      px-3.5 py-2
                      font-['Poppins',sans-serif]
                      text-[9px] font-semibold tracking-wide text-white
                      shadow-[0_3px_0_rgba(100,5,45,0.45),0_5px_9px_rgba(0,0,0,0.17),inset_0_1px_1px_rgba(255,255,255,0.22)]
                      transition-all duration-200
                      active:translate-y-[2px]
                      active:shadow-[0_1px_0_rgba(100,5,45,0.4),inset_0_1px_3px_rgba(0,0,0,0.12)]
                      hover:brightness-105

                      sm:mt-4 sm:gap-2 sm:px-4 sm:py-2.5
                      sm:text-[10px]

                      md:mt-5 md:px-5 md:py-3 md:text-xs
                    "
                  >
                    {slide.button}
                    <ArrowUpRight size={13} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* RESPONSIVE SLIDER HEIGHT */}
        <div
          className="
            h-[255px]
            sm:h-[340px]
            md:h-[390px]
            lg:h-[500px]
            xl:h-[580px]
          "
        />

        {/* PAGINATION - TABLET AND DESKTOP */}
        <div
          className="
            absolute bottom-3 left-1/2 z-20
            hidden -translate-x-1/2 items-center gap-2
            sm:flex md:bottom-4 lg:bottom-5
          "
        >
          {slides.map((slide, index) => (
            <button
              key={slide.eyebrow}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === current ? "true" : undefined}
              onClick={() => setCurrent(index)}
              className={`
                h-2 rounded-full
                transition-all duration-300
                ${
                  index === current
                    ? "w-8 bg-[var(--ss-primary-color)]"
                    : "w-2 bg-white/80 hover:bg-white"
                }
              `}
            />
          ))}
        </div>

        {/* SLIDE NUMBER - TABLET AND DESKTOP */}
        <div
          className="
            absolute bottom-3 right-4 z-20 hidden
            rounded-full bg-black/20 px-2 py-1
            font-['Poppins',sans-serif] text-[10px]
            tracking-widest text-white backdrop-blur-md

            sm:block md:bottom-4 md:right-5 md:text-xs
            lg:bottom-5 lg:right-6
          "
        >
          <span className="font-semibold">
            {String(current + 1).padStart(2, "0")}
          </span>
          <span className="mx-1 text-white/60">/</span>
          <span className="text-white/80">04</span>
        </div>
      </div>
    </section>
  );
}
