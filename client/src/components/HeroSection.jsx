
import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Tag,
} from "lucide-react";

import img1 from "../images/hero1.png";
import img2 from "../images/hero2.png";
import img3 from "../images/hero3.png";
import img4 from "../images/mainbg2.png";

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

  const nextSlide = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [current]);

  return (
    <section className="w-full bg-transparent ">
      <div
        className="
          relative mx-auto
          w-full max-w-[1500px]
          overflow-hidden
          
          bg-transparent
          shadow-[0_8px_28px_rgba(33,17,28,0.10)]
        "
      >
        {/* Slides */}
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
                  : "z-0 opacity-0 pointer-events-none"
              }
            `}
          >
            <img
              src={slide.image}
              alt={slide.eyebrow}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />

            {/* Readable image overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/5" />

            {/* Content */}
            <div className="relative flex h-full min-h-[390px] items-center px-5 py-12 sm:min-h-[460px] sm:px-10 lg:min-h-[580px] lg:px-16">
              <div className="w-full max-w-[430px] text-white">
                <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 font-['Poppins',sans-serif] text-[9px] font-medium tracking-[1.2px] backdrop-blur-md sm:text-[10px]">
                  <Tag size={12} />
                  {slide.eyebrow}
                </span>

                <h1 className="font-['Poppins',sans-serif] text-[29px] font-semibold leading-[1.18] tracking-tight sm:text-4xl lg:text-5xl">
                  {slide.title}
                  <span className="mt-1 block font-medium text-[#ff8cba]">
                    {slide.accent}
                  </span>
                </h1>

                <p className="mt-3 max-w-[310px] font-['Poppins',sans-serif] text-[11px] leading-[1.8] text-white/90 sm:mt-4 sm:text-sm sm:leading-6">
                  {slide.description}
                </p>

                <div className="mt-4 inline-flex items-center rounded-full border border-white/25 bg-white/15 px-3 py-1.5 font-['Poppins',sans-serif] text-[10px] font-semibold tracking-wide text-white backdrop-blur-md sm:mt-5 sm:text-xs">
                  {slide.offer}
                </div>

                <div>
                  <a
                    href={slide.link}
                    tabIndex={index === current ? 0 : -1}
                    className="
                      mt-4 inline-flex items-center gap-2
                      rounded-full
                      bg-[var(--ss-primary-color)]
                      px-4 py-2.5
                      font-['Poppins',sans-serif]
                      text-[10px] font-medium tracking-wide text-white
                      shadow-[0_4px_12px_rgba(0,0,0,0.15)]
                      transition-all duration-300
                      hover:-translate-y-0.5 hover:bg-[#c90b60]
                      sm:mt-5 sm:px-5 sm:py-3 sm:text-xs
                    "
                  >
                    {slide.button}
                    <ArrowUpRight size={15} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Reserve slide height */}
        <div className="min-h-[390px] sm:min-h-[460px] lg:min-h-[580px]" />

        {/* Previous / Next */}
        {/* <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="
            absolute left-2 top-1/2 z-20
            flex h-8 w-8 -translate-y-1/2 items-center justify-center
            rounded-full border border-white/40
            bg-black/25 text-white backdrop-blur-md
            transition hover:bg-[var(--ss-primary-color)]
            sm:left-5 sm:h-11 sm:w-11
          "
        >
          <ChevronLeft size={19} />
        </button> */}

        {/* <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="
            absolute right-2 top-1/2 z-20
            flex h-8 w-8 -translate-y-1/2 items-center justify-center
            rounded-full border border-white/40
            bg-black/25 text-white backdrop-blur-md
            transition hover:bg-[var(--ss-primary-color)]
            sm:right-5 sm:h-11 sm:w-11
          "
        >
          <ChevronRight size={19} />
        </button> */}

        {/* Slide indicators */}
        <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 sm:bottom-6 sm:gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.eyebrow}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === current ? "true" : undefined}
              onClick={() => setCurrent(index)}
              className={`
                h-1.5 rounded-full transition-all duration-300 sm:h-2
                ${
                  index === current
                    ? "w-6 bg-[var(--ss-primary-color)] sm:w-8"
                    : "w-1.5 bg-white/75 hover:bg-white sm:w-2"
                }
              `}
            />
          ))}
        </div>

        {/* Slide count */}
        <div className="absolute bottom-3 right-3 z-20 rounded-full bg-black/20 px-2 py-1 font-['Poppins',sans-serif] text-[9px] tracking-widest text-white backdrop-blur-sm sm:bottom-5 sm:right-6 sm:text-xs">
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
