// src/components/FeaturesSection.jsx

import { Image, Truck, UsersRound } from "lucide-react";

const features = [
  {
    icon: Image,
    title: "Make Your Own Designs",
  },
  {
    icon: Truck,
    title: "Ships in 7-9 Days",
  },
  {
    icon: UsersRound,
    title: "15,000+ Happy Customers",
  },
];

export default function FeaturesSection() {
  return (
    <section className="w-full bg-white shadow-none drop-shadow-none border-none">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 sm:grid-cols-3">
        {features.map((feature, index) => {
          const Icon = feature.icon;

          return (
            <div
              key={feature.title}
              className={`relative flex min-h-[108px] flex-col items-center justify-center gap-2 px-4 py-5 ${
                index !== 2
                  ? "after:absolute after:right-0 after:top-1/2 after:hidden after:h-11 after:w-px after:-translate-y-1/2 after:bg-[#dedede] sm:after:block"
                  : ""
              }`}
            >
              <Icon
                size={33}
                strokeWidth={2}
                className="text-[#ff3475]"
              />

              <p className="text-center text-[15px] font-semibold leading-5 text-black">
                {feature.title}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}