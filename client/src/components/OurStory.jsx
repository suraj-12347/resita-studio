import React from "react";
import { ArrowUpRight, Sparkles, Heart, Waves } from "lucide-react";
import storyImage from "../images/our-story-resin.png";


const OurStory = () => {
  return (
    <section className="relative overflow-hidden bg-[var(--ss-bg-color)] px-5 py-16 sm:px-8 sm:py-20 lg:px-16 lg:py-28">
      {/* Soft decorative background */}
      <div className="pointer-events-none absolute -left-24 top-20 h-64 w-64 rounded-full bg-[#e7b7c6]/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-10 h-72 w-72 rounded-full bg-[#b9d4ce]/30 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        {/* Section heading */}
        <div className="mb-10 flex items-center justify-between sm:mb-14">
          <div className="flex items-center gap-3">
            <span className="h-px w-9 bg-[#ec1682]" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8d5364] sm:text-xs">
              The Art Behind Resita
            </span>
          </div>

          <span className="hidden font-serif text-sm italic text-[#9e7c7c] sm:block">
            A little story, poured with love.
          </span>
        </div>

        {/* Main editorial layout */}
        <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
          {/* Image composition */}
          <div className="relative mx-auto w-full max-w-[590px] lg:mx-0">
            <div className="relative overflow-hidden rounded-t-[180px] rounded-b-[18px] bg-[#e5c9bb] p-2 sm:rounded-t-[260px] sm:p-3">
              <img
                src={storyImage}
                alt="Resita artisan carefully creating ocean-inspired resin art"
                className="h-[390px] w-full rounded-t-[170px] rounded-b-[12px] object-cover object-center sm:h-[540px] sm:rounded-t-[245px] lg:h-[610px]"
              />

              {/* Image caption */}
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between rounded-xl border border-white/40 bg-white/75 p-4 shadow-sm backdrop-blur-md sm:bottom-7 sm:left-7 sm:right-7 sm:p-5">
                <div>
                  <p className="mb-1 text-[9px] uppercase tracking-[0.22em] text-[#a16c7a]">
                    Made by hand
                  </p>
                  <p className="font-serif text-lg text-[#391b2b] sm:text-xl">
                    Art with a soul.
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ec1682] text-white">
                  <Sparkles size={18} strokeWidth={1.5} />
                </div>
              </div>
            </div>

            {/* Floating handmade seal */}
            <div className="absolute -right-3 top-12 flex h-[88px] w-[88px] rotate-12 items-center justify-center rounded-full border border-[#a77c47]/60 bg-[#f8eee5] text-center shadow-lg sm:-right-7 sm:top-16 sm:h-28 sm:w-28">
              <div className="flex flex-col items-center gap-1">
                <Waves size={21} className="text-[#497c79]" strokeWidth={1.4} />
                <span className="text-[8px] font-medium uppercase tracking-[0.15em] text-[#54253b] sm:text-[9px]">
                  Inspired by
                </span>
                <span className="font-serif text-sm italic text-[#54253b] sm:text-base">
                  Nature
                </span>
              </div>
            </div>

            {/* Small decorative marker */}
            {/* <span className="absolute -bottom-5 -left-3 font-serif text-6xl italic text-[#ec1682]/50 sm:-bottom-8 sm:-left-6 sm:text-8xl">
              R.
            </span> */}
          </div>

          {/* Story content */}
          <div className="relative pt-3 lg:pl-2 lg:pt-0">
            <p className="mb-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#ec1682] sm:text-xs">
              <Heart size={13} strokeWidth={1.7} />
              A passion poured into art
            </p>

            <h2 className="max-w-xl font-serif text-5xl leading-[1.0] tracking-[-0.035em] text-[#391b2b] ">
              More than art,
            
              <p className="font-normal  text-[#d94b87]">
                a feeling  
              </p>
             
              {/* <br className="hidden sm:block" /> */}
               you can bring home.
            </h2>

            <div className="my-7 flex items-center gap-3 sm:my-8">
              <span className="h-[2px] w-12 bg-[#ec1682]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#d5a56d]" />
              <span className="h-px w-12 bg-[#d9b8a9]" />
            </div>

            <p className="max-w-lg text-sm leading-7 text-[#755e60] sm:text-[15px] sm:leading-8">
              At Resita, we believe the most beautiful things are the ones
              made with heart. What begins as flowing resin, delicate
              details, and a little imagination becomes something uniquely
              yours.
            </p>

            <p className="mt-4 max-w-lg text-sm leading-7 text-[#755e60] sm:text-[15px] sm:leading-8">
              From ocean-inspired clocks to keepsakes made for your
              favourite moments, every creation brings together artistic
              expression and the warmth of something made by hand.
            </p>

            {/* Brand values */}
            <div className="mt-8 grid grid-cols-2 gap-4 border-y border-[#d9b8a9]/70 py-5 sm:mt-9 sm:gap-6 sm:py-6">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/70 text-[#ec1682]">
                  <Heart size={17} strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="font-serif text-base text-[#391b2b] sm:text-lg">
                    Made with love
                  </h3>
                  <p className="mt-1 text-[11px] leading-5 text-[#856d6c] sm:text-xs">
                    Thoughtful details in every creation.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/70 text-[#54847d]">
                  <Sparkles size={17} strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="font-serif text-base text-[#391b2b] sm:text-lg">
                    Uniquely yours
                  </h3>
                  <p className="mt-1 text-[11px] leading-5 text-[#856d6c] sm:text-xs">
                    Art that feels personal and special.
                  </p>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-8 flex flex-wrap items-center gap-5 sm:mt-9">
              <a
                href="/our-story"
                className="group inline-flex items-center gap-4  bg-[#ec1682] px-4 py-2.5 text-xs font-medium text-white shadow-[0_8px_22px_rgba(236,22,130,0.17)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#c9126c] hover:shadow-lg"
              >
                Discover Our Journey
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight size={16} />
                </span>
              </a>

              <span className="font-serif text-sm italic text-[#997c78]">
                Every piece tells a story.
              </span>
            </div>
          </div>
        </div>

        {/* Closing signature */}
        <div className="mt-16 flex items-center justify-center gap-4 sm:mt-24">
          <span className="h-px flex-1 max-w-28 bg-[#d7b5a7]" />
          <span className="font-serif text-sm italic text-[#9c6b7b] sm:text-base">
            With love, from Resita
          </span>
          <span className="h-px flex-1 max-w-28 bg-[#d7b5a7]" />
        </div>
      </div>
    </section>
  );
};

export default OurStory;