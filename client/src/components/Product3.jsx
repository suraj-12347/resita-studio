
import React, { useState } from "react";
import {
  Heart,
  Star,
  ArrowRight,
  Plus,
  Check,
} from "lucide-react";

import product1 from "../images/1.jpg";
import product3 from "../images/3.jpg";
import product4 from "../images/4.jpg";
import product5 from "../images/5.jpg";

const products = [
  {
    id: 1,
    name: "Birthday Guest Dropbox",
    description: "Beautiful handmade keepsake",
    image: product1,
    rating: 4.9,
    reviews: 126,
    price: "₹2,499",
    oldPrice: "₹2,899",
    link: "/products/birthday-guest-dropbox",
  },
  {
    id: 3,
    name: "Customized Wall Art",
    description: "Art that makes your space special",
    image: product3,
    rating: 4.8,
    reviews: 99,
    price: "₹1,899",
    oldPrice: "",
    link: "/products/customized-wall-art",
  },
  {
    id: 4,
    name: "Personalized Table Decor",
    description: "Elegant decor, made by hand",
    image: product4,
    rating: 4.9,
    reviews: 156,
    price: "₹1,199",
    oldPrice: "₹1,499",
    link: "/products/table-decor",
  },
//   {
//     id: 5,
//     name: "Personalized Name Plate",
//     description: "A personal touch for your home",
//     image: product5,
//     rating: 4.7,
//     reviews: 112,
//     price: "₹1,499",
//     oldPrice: "₹1,799",
//     link: "/products/name-plate",
//   },
];

const ResinCraftSection = () => {
  const [liked, setLiked] = useState([]);
  const [cart, setCart] = useState([]);

  const toggleLike = (id) => {
    setLiked((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const addToCart = (product) => {
    setCart((prev) => [...prev, product]);
  };

  return (
    <section className="relative w-full overflow-hidden bg-[var(--ss-bg-color)] px-3 py-8 sm:px-6 sm:py-10 lg:px-15 lg:py-12">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-20 top-10 h-52 w-52 rounded-full bg-[#f8b5d0]/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-0 h-56 w-56 rounded-full bg-[#e90d70]/[0.06] blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-stretch gap-5 md:grid-cols-2 md:gap-6 lg:gap-10">

        {/* LEFT CONTENT */}
        <div className="flex min-w-0 flex-col items-start justify-center py-2 md:py-0">

          <div className="mb-4 flex items-center gap-3 lg:mb-5">
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--ss-primary-color)] sm:text-xs">
              Crafted With Love
            </span>
            <span className="h-px w-10 bg-[var(--ss-primary-color)]/70 lg:w-14" />
          </div>

          <h2 className="max-w-xl  text-4xl  leading-[1.12] tracking-tight text-[var(--ss-font-color)] ">
            We Turn Moments Into{" "} <br/>
            <span className=" text-[var(--ss-primary-color)]">
              Timeless Keepsakes.
            </span>
          </h2>

          <p className="mt-2 max-w-lg text-sm leading-6 text-[#786a70] sm:mt-5 sm:text-base sm:leading-7">
            Every resin creation is thoughtfully handcrafted to capture
            special moments, add beauty to your space, and turn your
            imagination into something extraordinary.
          </p>

          {/* Benefits */}
          <div className="mt-5 flex flex-col gap-3 lg:mt-6 lg:gap-3.5">
            {[
              "Handcrafted with care and creativity",
              "Personalized designs made for you",
              "Unique keepsakes for life's special moments",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--ss-primary-color)] text-white">
                  <Check size={14} strokeWidth={2.5} />
                </span>

                <p className="text-xs leading-5 text-[#65565e] sm:text-sm">
                  {item}
                </p>
              </div>
            ))}
          </div>

          {/* Button */}
          <a
            href="/products"
            className="mt-6 inline-flex items-center gap-3  bg-[var(--ss-primary-color)] px-6 py-3 text-xs font-semibold text-white shadow-[0_5px_14px_rgba(233,13,112,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:gap-4 hover:shadow-[0_8px_18px_rgba(233,13,112,0.3)] lg:mt-7 lg:py-3.5 lg:text-sm"
          >
             Our Collection
            <ArrowRight size={16} />
          </a>
        </div>

        {/* RIGHT PRODUCTS */}
        <div className="flex min-w-0 flex-col justify-center">

          {/* Product Heading */}
          <div className="mb-3 flex items-end justify-between gap-2 sm:mb-4">
            {/* <div>
              <span className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.17em] text-[var(--ss-primary-color)] sm:text-[10px]">
                Customer Favorites
              </span>

              <h3 className="font-['Fraunces',serif] text-xl font-semibold text-[var(--ss-font-color)] sm:text-2xl">
                Our Best Sellers
              </h3>
            </div> */}

            {/* <a
              href="/products"
              className="mb-1 flex shrink-0 items-center gap-1 text-[10px] font-medium text-[var(--ss-font-color)] transition-colors hover:text-[var(--ss-primary-color)] sm:text-xs"
            >
              View All
              <ArrowRight size={13} />
            </a> */}
          </div>

          {/* Compact 2x2 Grid */}
<div className="columns-2 gap-2.5 sm:gap-3 lg:gap-4">
  {products.map((product, index) => {
    const isLarge = index === 2;

    return (
      <article
        key={product.id}
        className={`group mb-2.5 inline-flex w-full break-inside-avoid flex-col overflow-hidden rounded-[13px] border border-white/90 bg-[var(--ss-bg2-color)] shadow-[3px_4px_10px_rgba(33,17,28,0.08),-2px_-2px_6px_rgba(255,255,255,0.8)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[4px_7px_14px_rgba(33,17,28,0.12)] sm:mb-3 sm:rounded-[15px] ${
          isLarge ? "p-0" : ""
        }`}
      >
        {/* Product Image */}
        <div
          className={`relative mx-1.5 mt-1.5 overflow-hidden rounded-[9px] sm:mx-2 sm:mt-2 sm:rounded-[11px] ${
            isLarge ? "mx-2 mt-2 sm:mx-2.5 sm:mt-2.5" : ""
          }`}
        >
          <a
            href={product.link}
            aria-label={`View ${product.name}`}
            className="block"
          >
            <div
              className={`overflow-hidden ${
                isLarge
                  ? "h-[190px] sm:h-[230px] lg:h-[260px]"
                  : "h-[105px] sm:h-[125px] md:h-[115px] lg:h-[135px] xl:h-[100px] "
              }`}
            >
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </a>

          {/* Wishlist */}
          <button
            type="button"
            onClick={() => toggleLike(product.id)}
            aria-label={
              liked.includes(product.id)
                ? "Remove from wishlist"
                : "Add to wishlist"
            }
            aria-pressed={liked.includes(product.id)}
            className={`absolute right-1.5 top-1.5 flex items-center justify-center rounded-full bg-white/95 text-[var(--ss-primary-color)] shadow-sm transition-all hover:scale-105 active:scale-90 ${
              isLarge
                ? "h-9 w-9 sm:right-2.5 sm:top-2.5 sm:h-10 sm:w-10"
                : "h-7 w-7 sm:right-2 sm:top-2 sm:h-8 sm:w-8"
            }`}
          >
            <Heart
              size={isLarge ? 19 : 15}
              strokeWidth={1.8}
              fill={liked.includes(product.id) ? "currentColor" : "none"}
            />
          </button>

          {/* Sale Badge */}
          {product.oldPrice && (
            <span
              className={`absolute bottom-1.5 left-1.5 rounded-full bg-white/95 font-semibold text-[var(--ss-primary-color)] shadow-sm ${
                isLarge
                  ? "px-2.5 py-1 text-[10px] sm:bottom-2.5 sm:left-2.5 sm:text-xs"
                  : "px-2 py-0.5 text-[8px]"
              }`}
            >
              SALE
            </span>
          )}
        </div>

        {/* Product Details */}
        <div
          className={`flex flex-1 flex-col ${
            isLarge
              ? "px-3 pb-3 pt-2.5 sm:px-3.5 sm:pb-4 sm:pt-3"
              : "px-2 pb-2 pt-1.5 sm:px-2.5 sm:pb-2.5"
          }`}
        >
          <a href={product.link} className="block">
            <h4
              className={`font-semibold leading-snug text-[var(--ss-font-color)] transition-colors group-hover:text-[var(--ss-primary-color)] ${
                isLarge
                  ? "text-sm sm:text-base lg:text-lg"
                  : "truncate text-[10px] sm:text-xs lg:text-[13px]"
              }`}
            >
              {product.name}
            </h4>
          </a>

          {/* Rating */}
          <div className={`flex items-center gap-1 ${isLarge ? "mt-2" : "mt-1"}`}>
            <Star
              size={isLarge ? 14 : 10}
              fill="#D5A344"
              stroke="#D5A344"
            />
            <span
              className={`font-semibold text-[var(--ss-font-color)] ${
                isLarge ? "text-xs sm:text-sm" : "text-[9px]"
              }`}
            >
              {product.rating}
            </span>
            <span
              className={`truncate text-[var(--ss-placeholder-color)] ${
                isLarge ? "text-[10px] sm:text-xs" : "text-[8px] sm:text-[9px]"
              }`}
            >
              ({product.reviews})
            </span>
          </div>

          {/* Price and Add to Cart */}
          <div
            className={`flex items-center justify-between gap-1 ${
              isLarge ? "mt-3 sm:mt-4" : "mt-1.5"
            }`}
          >
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-1">
              <span
                className={`font-bold text-[var(--ss-primary-color)] ${
                  isLarge ? "text-base sm:text-lg" : "text-[11px] sm:text-xs lg:text-sm"
                }`}
              >
                {product.price}
              </span>

              {product.oldPrice && (
                <span
                  className={`text-[var(--ss-placeholder-color)] line-through ${
                    isLarge ? "text-[10px] sm:text-xs" : "text-[8px] sm:text-[9px]"
                  }`}
                >
                  {product.oldPrice}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => addToCart(product)}
              aria-label={`Add ${product.name} to cart`}
              className={`flex shrink-0 items-center justify-center rounded-full bg-[var(--ss-primary-color)] text-white shadow-[2px_3px_6px_rgba(233,13,112,0.2)] transition-all hover:scale-105 active:scale-90 ${
                isLarge ? "h-8 w-8 sm:h-9 sm:w-9" : "h-6 w-6 sm:h-7 sm:w-7"
              }`}
            >
              <Plus size={isLarge ? 18 : 14} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </article>
    );
  })}
</div>

          {cart.length > 0 && (
            <p className="mt-2 text-right text-[10px] text-[var(--ss-placeholder-color)]">
              {cart.length} {cart.length === 1 ? "item" : "items"} added
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default ResinCraftSection;
