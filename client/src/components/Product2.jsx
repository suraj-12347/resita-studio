
// src/components/Products.jsx

import { useState } from "react";
import { Heart, Star, ArrowRight, Plus } from "lucide-react";

import product1 from "../images/1.jpg";
import product3 from "../images/3.jpg";
import product4 from "../images/4.jpg";
import product5 from "../images/5.jpg";
import product6 from "../images/6.jpg";
import product7 from "../images/7.jpg";
import product8 from "../images/8.jpg";
import product9 from "../images/9.jpg";
import product10 from "../images/10.jpg";
import product11 from "../images/11.jpg";
import product13 from "../images/13.jpg";
import product14 from "../images/14.jpg";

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
  {
    id: 5,
    name: "Personalized Name Plate",
    description: "A personal touch for your home",
    image: product5,
    rating: 4.7,
    reviews: 112,
    price: "₹1,499",
    oldPrice: "₹1,799",
    link: "/products/name-plate",
  },
  {
    id: 6,
    name: "Resin Photo Frame",
    description: "Keep your memories close",
    image: product6,
    rating: 4.8,
    reviews: 84,
    price: "₹1,299",
    oldPrice: "",
    link: "/products/resin-photo-frame",
  },
  {
    id: 7,
    name: "Customized Couple Gift",
    description: "Made for your special someone",
    image: product7,
    rating: 4.9,
    reviews: 73,
    price: "₹1,699",
    oldPrice: "₹1,999",
    link: "/products/couple-gift",
  },
  {
    id: 8,
    name: "Handcrafted Resin Art",
    description: "Unique art for your favorite space",
    image: product8,
    rating: 4.8,
    reviews: 65,
    price: "₹2,199",
    oldPrice: "",
    link: "/products/resin-art",
  },
  {
    id: 9,
    name: "Personalized Keychain",
    description: "A little gift with meaning",
    image: product9,
    rating: 4.7,
    reviews: 112,
    price: "₹399",
    oldPrice: "₹599",
    link: "/products/personalized-keychain",
  },
  {
    id: 10,
    name: "Resin Jewellery Set",
    description: "Handmade pieces for your style",
    image: product10,
    rating: 4.8,
    reviews: 54,
    price: "₹999",
    oldPrice: "",
    link: "/products/resin-jewellery",
  },
  {
    id: 11,
    name: "Customized Wedding Gift",
    description: "A keepsake for lasting memories",
    image: product11,
    rating: 4.9,
    reviews: 59,
    price: "₹1,999",
    oldPrice: "₹2,499",
    link: "/products/wedding-gift",
  },
  {
    id: 13,
    name: "Personalized Birthday Gift",
    description: "Make their day unforgettable",
    image: product13,
    rating: 4.8,
    reviews: 44,
    price: "₹1,299",
    oldPrice: "₹1,599",
    link: "/products/birthday-gift",
  },
  {
    id: 14,
    name: "Premium Resin Keepsake",
    description: "A timeless handcrafted treasure",
    image: product14,
    rating: 4.9,
    reviews: 32,
    price: "₹1,899",
    oldPrice: "",
    link: "/products/resin-keepsake",
  },
];

export default function Products() {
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

  // Exactly 4 products in this section
  const bestSellers = products.slice(0, 4);

  return (
    <section className="w-full bg-transparent px-2 py-1">
      {/* Heading */}
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="font-['Playfair_Display',serif] text-[18px] font-semibold leading-none text-[var(--ss-font-color)] sm:text-3xl px-2">
          Best Sellers
        </h2>

        <a
          href="/products"
          className="
            flex shrink-0 items-center gap-1
            text-[10px] font-medium text-[var(--ss-font-color)]
            transition-colors hover:text-[var(--ss-primary-color)]
            sm:text-sm
          "
        >
          View All
          <ArrowRight size={13} />
        </a>
      </div>

      {/* Four Product Cards */}
      <div className="grid grid-cols-4 gap-2 sm:gap-4 md:gap-5">
        {bestSellers.map((product) => (
       
<article
  key={product.id}
  className="
    group min-w-0 overflow-hidden rounded-[10px]
    border border-white/90
    bg-[var(--ss-bg2-color)]
    
    transition-shadow duration-300
    shadow-[4px_5px_12px_rgba(33,17,28,0.12),-3px_-3px_7px_rgba(255,255,255,0.8)]
    sm:rounded-xl
  "
>
  {/* Product Image */}
  <div className="relative m-1 overflow-hidden rounded-lg bg-white">
    <a
      href={product.link}
      aria-label={`View ${product.name}`}
      className="block"
    >
      <div className="aspect-[0.9/1] w-full">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="
            h-full w-full object-cover
            transition-transform duration-500
            group-hover:scale-105
          "
        />
      </div>
    </a>

    {/* Like Button */}
    <button
      type="button"
      onClick={() => toggleLike(product.id)}
      aria-label={
        liked.includes(product.id)
          ? "Remove from wishlist"
          : "Add to wishlist"
      }
      aria-pressed={liked.includes(product.id)}
      className={`
        absolute right-1 top-1
        flex h-6 w-6 items-center justify-center
        rounded-full border border-white
        transition-all duration-200
        active:scale-90
        sm:right-1.5 sm:top-1.5 sm:h-8 sm:w-8
        ${
          liked.includes(product.id)
            ? "bg-[var(--ss-bg-color)] text-[var(--ss-primary-color)] shadow-[inset_2px_2px_4px_rgba(33,17,28,0.12),inset_-2px_-2px_4px_rgba(255,255,255,0.8)]"
            : "bg-white/90 text-[var(--ss-font-color)] shadow-[2px_3px_6px_rgba(33,17,28,0.15),-1px_-1px_3px_rgba(255,255,255,0.9)] hover:text-[var(--ss-primary-color)]"
        }
      `}
    >
      <Heart
        size={13}
        strokeWidth={1.8}
        fill={liked.includes(product.id) ? "currentColor" : "none"}
        className="sm:h-4 sm:w-4"
      />
    </button>

    {/* Sale Badge */}
    {product.oldPrice && (
      <span
        className="
          absolute bottom-1 left-1
          rounded-full bg-white/95
          px-1.5 py-0.5
          text-[8px] font-semibold
          text-[var(--ss-primary-color)]
          shadow-sm
          sm:bottom-2 sm:left-2 sm:px-2 sm:text-[10px]
        "
      >
        SALE
      </span>
    )}
  </div>

  {/* Product Details */}
  <div className="px-1.5 pb-1.5 pt-0 sm:px-2 sm:pb-2 sm:pt-0.5">
    {/* Product Name */}
    <a href={product.link} className="block">
      <h3
        className="
          truncate text-[10px] font-semibold leading-[14px]
          text-[var(--ss-font-color)]
          transition-colors
          group-hover:text-[var(--ss-primary-color)]
          sm:text-sm sm:leading-4
        "
      >
        {product.name}
      </h3>
    </a>

    {/* Description */}
    <p
      className="
        mt-0.5 truncate
        text-[8px] leading-[10px]
        text-[var(--ss-placeholder-color)]
        sm:text-[10px] sm:leading-3
      "
    >
      {product.description}
    </p>

    {/* Rating */}
    <div className="mt-1 flex min-w-0 items-center gap-[2px] sm:mt-1.5 sm:gap-0.5">
      <div className="flex shrink-0 items-center gap-px">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={8}
            fill="#D5A344"
            stroke="#D5A344"
            strokeWidth={1}
            className="sm:h-3 sm:w-3"
          />
        ))}
      </div>

      <span className="truncate text-[7px] leading-none text-[var(--ss-placeholder-color)] sm:text-[10px]">
        ({product.reviews})
      </span>
    </div>

    {/* Price and Add Button */}
    <div className="mt-1 flex items-center justify-between gap-1 sm:mt-1.5">
      <div className="min-w-0">
        <p className="truncate text-[10px] font-bold leading-tight text-[var(--ss-font-color)] sm:text-sm">
          {product.price}
        </p>

        {product.oldPrice && (
          <p className="mt-0.5 truncate text-[8px] leading-tight text-[var(--ss-placeholder-color)] line-through sm:text-[10px]">
            {product.oldPrice}
          </p>
        )}
      </div>

      {/* 3D Add Button */}
      <button
        type="button"
        onClick={() => addToCart(product)}
        aria-label={`Add ${product.name} to cart`}
        className="
          flex h-5 w-5 shrink-0 items-center justify-center
          rounded-full
          bg-[var(--ss-primary-color)] text-white
          shadow-[2px_3px_5px_rgba(33,17,28,0.18),inset_0_1px_1px_rgba(255,255,255,0.25)]
          transition-all duration-200
          hover:brightness-105
          active:translate-y-px
          active:shadow-[inset_2px_2px_4px_rgba(33,17,28,0.2)]
          sm:h-7 sm:w-7
        "
      >
        <Plus size={12} strokeWidth={2.5} className="sm:h-4 sm:w-4" />
      </button>
    </div>
  </div>
</article>

        ))}
      </div>
    </section>
  );
}
