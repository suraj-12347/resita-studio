import React from "react";
import { Heart, Star, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useShop } from "../context/ShopContext";
import { money, mediaUrl } from "../api/client";

export default function ProductCard({ product }) {
  const { addToCart, isWishlisted, toggleWishlist } = useShop();
  const navigate = useNavigate();
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState("");
  if (!product) return null;
  const id = product.id || product._id;
  const href = `/products/${product.slug || id}`;
  const liked = isWishlisted(id);
  const img = product.image || mediaUrl(product.images?.[0]?.url || product.images?.[0]);
  const average = Number(product.averageRating ?? product.ratingAverage ?? 0);
  const add = async () => {
    if (product.hasVariants || (product.customizationOptions || []).some((option) => option.required)) { navigate(href); return; }
    try {
      setBusy(true);
      await addToCart(product);
      setMessage("Added");
      window.setTimeout(() => setMessage(""), 1800);
    } catch (e) { setMessage(e.message); }
    finally { setBusy(false); }
  };

  return (
    <article className="group relative min-w-0 overflow-hidden rounded-xl border border-white bg-white/80 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <Link to={href} aria-label={`View ${product.name}`} className="absolute inset-0 z-0 rounded-xl" />
      <div className="relative z-10 m-1 overflow-hidden rounded-lg bg-[#f4e3d9]">
        <Link to={href} className="block aspect-[.9/1]"><img src={img || "/favicon.svg"} alt={product.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /></Link>
        <button onClick={() => toggleWishlist(id)} className="absolute right-2 top-2 rounded-full bg-white p-2 text-pink-600 shadow" aria-label="Toggle wishlist"><Heart size={17} fill={liked ? "currentColor" : "none"} /></button>
        {product.compareAtPrice > product.price && <span className="absolute bottom-2 left-2 rounded-full bg-white px-2 py-1 text-xs font-semibold text-pink-600">SALE</span>}
      </div>
      <div className="relative z-10 p-3">
        <Link to={href} className="block"><h3 className="truncate text-sm font-semibold text-[#21111c] hover:text-pink-600">{product.name}</h3></Link>
        <p className="pointer-events-none mt-1 line-clamp-2 min-h-8 text-xs text-gray-500">{product.shortDescription || product.description || "Handcrafted with love"}</p>
        <Link to={href} className="mt-2 flex w-fit items-center gap-1 text-amber-500"><Star size={12} fill="currentColor" /><span className="text-[10px] text-gray-500">{average ? average.toFixed(1) : "New"} {product.reviewCount ? `(${product.reviewCount})` : ""}</span></Link>
        <div className="mt-3 flex items-center justify-between gap-2"><div><b className="text-sm">{money(product.price)}</b>{product.compareAtPrice > product.price && <del className="ml-2 text-xs text-gray-400">{money(product.compareAtPrice)}</del>}</div><button disabled={busy || product.stock === 0} onClick={add} className="rounded-full bg-[#e90d70] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"><span className="flex items-center gap-1"><ShoppingBag size={14} />{busy ? "…" : message || (product.hasVariants || (product.customizationOptions || []).some((option) => option.required) ? "View options" : "Add")}</span></button></div>
      </div>
    </article>
  );
}
