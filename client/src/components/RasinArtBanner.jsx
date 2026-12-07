import React from "react";
import { ArrowRight } from "lucide-react";
import glassbg from "../images/glasseffectbg.png";

const ResinArtBanner = () => {
  return (
    <section className="w-full px-0">
      <div
        className="relative isolate flex min-h-[220px] w-full items-center overflow-hidden bg-cover bg-center md:min-h-[280px] md:bg-fixed"
        style={{
          backgroundImage: `url(${glassbg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* Gradient Overlay */}
        <div
          className="absolute inset-0 z-0 pointer-events-none"
          style={{
            background:
              "linear-gradient(90deg, rgba(33,17,28,0.70), rgba(33,17,28,0.35))",
          }}
        />

        {/* Content */}
        <div
          className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-6 px-6 py-10 sm:px-10 md:flex-row md:items-center md:px-16 lg:px-20"
        >
          <div className="max-w-2xl">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.3em] text-[#F8B5D0]">
              Crafted with Love
            </p>

            <h2 className="font-['Fraunces'] text-2xl font-semibold leading-tight text-white sm:text-3xl md:text-4xl">
              Art That Makes Every
              <span className="block text-[#F8B5D0]">
                Moment Special.
              </span>
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-6 text-white/85">
              Discover handcrafted resin creations that bring
              color, elegance, and a personal touch to your space.
            </p>
          </div>

          <a
            href="/products"
            className="inline-flex shrink-0 items-center gap-3 bg-[#E90D70] px-6 py-3 text-sm font-medium text-white transition duration-300 hover:bg-[#C80A60]"
          >
            Explore Collection
            <ArrowRight size={17} />
          </a>
        </div>
      </div>
    </section>
  );
};

export default ResinArtBanner;