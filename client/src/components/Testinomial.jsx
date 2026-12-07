
import React, { useState } from "react";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";

const testimonials = [
  {
    name: "Priya Sharma",
    location: "New Delhi, India",
    product: "Custom Resin Clock",
    initials: "PS",
    color: "bg-[#E9B9C8]",
    review:
      "The clock is even more beautiful in person! The ocean effect and golden details look absolutely stunning. It made my living room feel so special.",
  },
  {
    name: "Ananya Verma",
    location: "Mumbai, India",
    product: "Personalized Resin Art",
    initials: "AV",
    color: "bg-[#C5D9D2]",
    review:
      "I ordered a personalized resin piece as a gift, and the finishing was amazing. You can really see the care and creativity in every little detail.",
  },
  {
    name: "Ritika Mehta",
    location: "Jaipur, India",
    product: "Resin Table Decor",
    initials: "RM",
    color: "bg-[#E9D1A9]",
    review:
      "Absolutely loved my purchase! The colors, quality, and packaging were beautiful. It looks like a piece of art in my home.",
  },
];

export default function Testimonials() {
  const [active, setActive] = useState(0);

  const next = () =>
    setActive((prev) => (prev + 1) % testimonials.length);

  const previous = () =>
    setActive(
      (prev) => (prev - 1 + testimonials.length) % testimonials.length
    );

  return (
    <section className="bg-[var(--ss-bg-color)] px-5 py-16 md:px-10 md:py-20">
      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-10 text-center md:mb-14">
          <span className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.3em] text-[#E90D70]">
            Kind Words, Happy Hearts
          </span>

          <h2 className="text-3xl font-bold text-[#21111C] md:text-4xl">
            Loved by Our Customers
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#76636A]">
            Every creation has a story, and nothing makes us happier
            than becoming a little part of yours.
          </p>

          <div className="mx-auto mt-5 h-[2px] w-14 bg-[#E90D70]" />
        </div>

        {/* Review Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {testimonials.map((item, index) => (
            <article
              key={item.name}
              className={`relative flex flex-col rounded-sm border border-[#D7BDAE] bg-[#FBF7F3] p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl md:p-8 ${
                index === 1 ? "md:-translate-y-3" : ""
              }`}
            >
              <Quote
                size={34}
                strokeWidth={1.4}
                className="mb-5 text-[#E90D70]/50"
              />

              <div className="mb-5 flex gap-1 text-[#E90D70]">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={14}
                    fill="currentColor"
                    strokeWidth={1}
                  />
                ))}
              </div>

              <p className="flex-1 text-sm leading-7 text-[#5F4B52] text-justify">
                "{item.review}"
              </p>

              <div className="my-6 border-t border-[#E8D5C8]" />

              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${item.color} text-sm font-semibold text-[#493039]`}
                >
                  {item.initials}
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-[#21111C]">
                    {item.name}
                  </h3>

                  <p className="mt-1 text-xs text-[#8C777D]">
                    {item.location}
                  </p>

                  <p className="mt-2 text-[10px] font-medium uppercase tracking-wider text-[#E90D70]">
                    {item.product}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Slider Controls */}
        <div className="mt-10 flex items-center justify-center gap-5">
          <button
            onClick={previous}
            aria-label="Previous testimonial"
            className="flex h-10 w-10 items-center justify-center border border-[#CDB2A4] text-[#21111C] transition hover:border-[#E90D70] hover:bg-[#E90D70] hover:text-white"
          >
            <ChevronLeft size={19} />
          </button>

          <div className="flex items-center gap-2">
            {testimonials.map((item, index) => (
              <button
                key={item.name}
                onClick={() => setActive(index)}
                aria-label={`Show testimonial ${index + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  active === index
                    ? "w-7 bg-[#E90D70]"
                    : "w-2 bg-[#C7AA9B]"
                }`}
              />
            ))}
          </div>

          <button
            onClick={next}
            aria-label="Next testimonial"
            className="flex h-10 w-10 items-center justify-center border border-[#CDB2A4] text-[#21111C] transition hover:border-[#E90D70] hover:bg-[#E90D70] hover:text-white"
          >
            <ChevronRight size={19} />
          </button>
        </div>

        {/* CTA */}
        <div className="mt-10 text-center">
          <a
            href="/"
            className="inline-flex items-center gap-2 bg-[#E90D70] px-7 py-3 text-xs font-medium text-white transition hover:bg-[#C80A60]"
          >
            Explore Our Collection
            <ChevronRight size={15} />
          </a>
        </div>

      </div>
    </section>
  );
}
