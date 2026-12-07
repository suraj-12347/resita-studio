import React from "react";
import { Heart, Plus } from "lucide-react";

export default function ProductCard({
  product,
  liked = [],
  onToggleLike,
  onAddToCart,
}) {
  const isLiked = liked.includes(product.id);

  return (
    <article className="product-card group min-w-0">
      <div className="product-image-wrap relative overflow-hidden rounded-xl bg-white">
        {/* Product Image */}
        <div className="relative aspect-square overflow-hidden bg-[#f4e3d9]">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="product-image h-full w-full object-cover"
          />

          {/* Wishlist */}
          <button
            type="button"
            onClick={() => onToggleLike?.(product.id)}
            aria-label={isLiked ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={isLiked}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#321c20] shadow-sm transition hover:scale-110 hover:text-[var(--ss-primary-color)]"
          >
            <Heart
              size={16}
              fill={isLiked ? "var(--ss-primary-color)" : "none"}
              color={isLiked ? "var(--ss-primary-color)" : "currentColor"}
              strokeWidth={1.7}
            />
          </button>

          {/* Sale Badge */}
          {product.sale && (
            <span className="absolute left-2 top-2 rounded-md bg-[var(--ss-primary-color)] px-2 py-1 text-[9px] font-medium uppercase tracking-wide text-white">
              Sale
            </span>
          )}

          {/* Add to Cart */}
          <button
            type="button"
            onClick={() => onAddToCart?.(product)}
            aria-label={`Add ${product.name} to cart`}
            className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ss-primary-color)] text-white shadow-md transition hover:scale-110 hover:bg-[#c90b61]"
          >
            <Plus size={18} />
          </button>
        </div>

        {/* Product Details */}
        <div className="p-3">
          <h3 className="line-clamp-2 text-sm font-medium leading-5 text-[var(--ss-font-color)]">
            {product.name}
          </h3>

          {product.rating && (
            <div className="mt-1 flex items-center gap-1 text-xs text-[#9a858a]">
              <span className="text-[#d5a14c]">★</span>
              <span>{product.rating}</span>
            </div>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[var(--ss-primary-color)]">
              {product.price}
            </span>

            {product.oldPrice && (
              <span className="text-xs text-[#9a858a] line-through">
                {product.oldPrice}
              </span>
            )}
          </div>

          {product.available === false && (
            <p className="mt-2 text-xs text-red-500">Out of stock</p>
          )}
        </div>
      </div>
    </article>
  );
}