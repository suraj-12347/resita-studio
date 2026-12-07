import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { apiData, mediaUrl, money, normalizeProduct } from "../api/client";
import { useShop } from "../context/ShopContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const unwrap = (data) => data?.product || data?.data?.product || data?.data || data;

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [variant, setVariant] = useState("");
  const [custom, setCustom] = useState({});
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [eligibleOrders, setEligibleOrders] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [reviewOrder, setReviewOrder] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewBusy, setReviewBusy] = useState(false);
  const { addToCart, isWishlisted, toggleWishlist } = useShop();
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    let active = true;
    setLoading(true); setError(""); setProduct(null);
   
const loadProduct = async () => {
  try {
    let data;

    const isMongoId = /^[a-f\d]{24}$/i.test(id);

    if (isMongoId) {
      data = await apiData(
        `/products/id/${encodeURIComponent(id)}`,
        { auth: false }
      );
    } else {
      data = await apiData(
        `/products/slug/${encodeURIComponent(id)}`,
        { auth: false }
      );
    }

    if (!active) return;

    const normalized = normalizeProduct(unwrap(data));

    if (!normalized?.id) {
      throw new Error("Product details were not returned by the server.");
    }

    setProduct(normalized);

    const firstVariant = normalized.variants?.find((v) => v.isActive);

    if (firstVariant) {
      setVariant(String(firstVariant._id || firstVariant.id));
    }
  } catch (e) {
    if (active) setError(e.message || "Unable to load product.");
  } finally {
    if (active) setLoading(false);
  }
};

    loadProduct();
    return () => { active = false; };
  }, [id]);

  const loadReviews = async (productId) => {
    try {
      const data = await apiData(`/reviews/product/${productId}?page=1&limit=10`, {
  auth: false,
});
      setReviews(data.reviews || data.items || []);
    } catch {
      setReviews([]);
    }
  };

  useEffect(() => {
    if (product?.id) loadReviews(product.id);
  }, [product?.id]);

  useEffect(() => {
    let active = true;
    if (!user || !product?.id) { setEligibleOrders([]); setMyReviews([]); return; }
    Promise.all([
      apiData("/orders?limit=50"),
      apiData("/reviews/mine?page=1&limit=50").catch(() => ({ reviews: [] })),
    ]).then(([ordersData, reviewsData]) => {
      if (!active) return;
      const orders = ordersData.orders || ordersData.items || [];
      setEligibleOrders(orders.filter((order) => order.orderStatus === "delivered" && (order.items || []).some((item) => String(item.product?._id || item.product?.id || item.product || item.productId) === String(product.id))));
      setMyReviews(reviewsData.reviews || reviewsData.items || []);
    }).catch(() => { if (active) setEligibleOrders([]); });
    return () => { active = false; };
  }, [user, product?.id]);

  if (loading) return <div className="p-20 text-center">Loading product…</div>;
  if (error || !product) return <div className="p-20 text-center">{error || "Product not found"} <Link className="text-pink-600" to="/products">Shop products</Link></div>;

  const images = (product.images || []).map((image) => mediaUrl(image?.url || image)).filter(Boolean);
  const selected = product.variants?.find((item) => String(item._id || item.id) === String(variant));
  const price = Number(selected?.price ?? product.price);
  const options = product.customizationOptions || [];
  const ownReview = myReviews.find((review) => String(review.product?._id || review.product?.id || review.product) === String(product.id));
  const ratingAverage = Number(product.averageRating ?? product.ratingAverage ?? 0);
  const add = async () => {
    try {
      const customizations = options.filter((option) => option.type !== "image" && custom[option._id || option.id]).map((option) => ({ optionId: option._id || option.id, name: option.name, type: option.type, value: custom[option._id || option.id] }));
      await addToCart(product, { variantId: variant || undefined, quantity: qty, customizations });
      setNotice("Added to your bag");
    } catch (e) { setNotice(e.message); }
  };

  const submitReview = async (event) => {
    event.preventDefault();
    if (!reviewOrder) { setReviewMessage("Select the delivered order first."); return; }
    if (!reviewTitle.trim() && !reviewComment.trim()) { setReviewMessage("Please add a title or comment."); return; }
    setReviewBusy(true);
    try {
      await apiData("/reviews", { method: "POST", body: { productId: product.id, orderId: reviewOrder, rating: reviewRating, title: reviewTitle.trim(), comment: reviewComment.trim() } });
      setReviewMessage("Review submitted for admin approval.");
      setReviewTitle(""); setReviewComment("");
      const data = await apiData("/reviews/mine?page=1&limit=100");
      setMyReviews(data.reviews || data.items || []);
    } catch (e) { setReviewMessage(e.message); }
    finally { setReviewBusy(false); }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-2xl bg-white"><img src={images[0] || product.image || "/favicon.svg"} alt={product.name} className="aspect-square w-full object-cover" /></div>
          {images.length > 1 && <div className="mt-3 grid grid-cols-4 gap-2">{images.slice(1).map((src, index) => <img key={index} src={src} alt={`${product.name} ${index + 2}`} className="aspect-square w-full rounded-lg object-cover" />)}</div>}
        </div>
        <div>
          <p className="text-xs uppercase tracking-[.25em] text-pink-600">Resita Studio</p>
          <h1 className="mt-2 font-[\'Fraunces\',serif] text-4xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-2"><div className="flex text-amber-500">{[1,2,3,4,5].map((n) => <Star key={n} size={15} fill={ratingAverage >= n ? "currentColor" : "none"} />)}</div><span className="text-sm text-gray-500">{ratingAverage ? ratingAverage.toFixed(1) : "No ratings"} {product.reviewCount ? `· ${product.reviewCount} reviews` : ""}</span></div>
          <div className="mt-4 flex items-center gap-2"><b className="text-2xl">{money(price)}</b>{product.compareAtPrice > price && <del className="text-gray-400">{money(product.compareAtPrice)}</del>}</div>
          <p className="mt-5 whitespace-pre-line text-sm leading-7 text-gray-600">{product.description}</p>
          {product.hasVariants && <div className="mt-6"><label className="mb-2 block text-sm font-semibold">Choose variant</label><select value={variant} onChange={(e) => setVariant(e.target.value)} className="w-full rounded-xl border bg-white p-3"><option value="">Select variant</option>{(product.variants || []).filter((v) => v.isActive).map((v) => <option key={v._id || v.id} value={v._id || v.id}>{v.name} — {money(v.price)}</option>)}</select></div>}
          {options.filter((option) => option.type !== "image").map((option) => <div key={option._id || option.id} className="mt-5"><label className="mb-2 block text-sm font-semibold">{option.name}{option.required ? " *" : ""}</label>{option.type === "select" ? <select required={option.required} value={custom[option._id || option.id] || ""} onChange={(e) => setCustom((state) => ({ ...state, [option._id || option.id]: e.target.value }))} className="w-full rounded-xl border bg-white p-3"><option value="">Choose</option>{(option.options || []).map((value) => <option key={value}>{value}</option>)}</select> : <input maxLength={option.maxLength || 1000} required={option.required} value={custom[option._id || option.id] || ""} onChange={(e) => setCustom((state) => ({ ...state, [option._id || option.id]: e.target.value }))} placeholder={`Enter ${option.name}`} className="w-full rounded-xl border bg-white p-3" />}</div>)}
          {options.some((option) => option.type === "image" && option.required) && <p className="mt-3 text-sm text-amber-700">This product requires image customization, which the current backend cart does not support yet. Please contact us before ordering.</p>}
          <div className="mt-6 flex flex-wrap items-center gap-3"><div className="flex items-center rounded-full border"><button className="px-4 py-3" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button><span>{qty}</span><button className="px-4 py-3" onClick={() => setQty((q) => Math.min(99, q + 1))}>+</button></div><button disabled={!product.hasVariants ? product.stock < qty : !selected || selected.stock < qty} onClick={add} className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#e90d70] px-6 py-3 font-semibold text-white disabled:opacity-40"><ShoppingBag size={18} /> Add to bag</button><button onClick={() => toggleWishlist(product.id)} className="rounded-full border p-3 text-pink-600"><Heart fill={isWishlisted(product.id) ? "currentColor" : "none"} /></button></div>
          {notice && <p className="mt-3 text-sm text-pink-700">{notice}</p>}
          <p className="mt-4 text-xs text-gray-500">{(selected?.stock ?? product.stock) > 0 ? `${selected?.stock ?? product.stock} available` : "Currently out of stock"}</p>
        </div>
      </div>

      <section className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-2"><h2 className="font-[\'Fraunces\',serif] text-3xl">Customer reviews</h2><span className="text-sm text-gray-500">{reviews.length} approved review(s)</span></div>
        {reviews.length ? <div className="mt-5 grid gap-4 md:grid-cols-2">{reviews.map((review) => <article key={review._id} className="rounded-xl bg-white p-5"><div className="flex gap-1 text-amber-500">{[1,2,3,4,5].map((n) => <Star key={n} size={14} fill={n <= review.rating ? "currentColor" : "none"} />)}</div><p className="mt-2 font-semibold">{review.title || "Verified customer"}</p><p className="mt-2 whitespace-pre-line text-sm text-gray-600">{review.comment}</p><p className="mt-3 text-xs text-gray-400">{review.user?.name ? `By ${review.user.name}` : "Verified purchase"}</p></article>)}</div> : <p className="mt-4 text-sm text-gray-500">No approved reviews yet.</p>}
      </section>

      {user && eligibleOrders.length > 0 && <section className="mt-10 rounded-2xl bg-white p-6"><h2 className="font-[\'Fraunces\',serif] text-2xl">Write a review</h2>{ownReview ? <p className="mt-3 text-sm text-gray-600">You have already reviewed this product. Status: <b className="capitalize">{ownReview.status || "pending"}</b>.</p> : <><p className="mt-1 text-sm text-gray-500">Only delivered purchases can be reviewed. Your review will be checked before publishing.</p><form className="mt-4 space-y-3" onSubmit={submitReview}><select required value={reviewOrder} onChange={(e) => setReviewOrder(e.target.value)} className="w-full rounded-lg border p-3"><option value="">Select delivered order</option>{eligibleOrders.map((order) => <option key={order._id} value={order._id}>{order.orderNumber}</option>)}</select><div className="flex items-center gap-2"><span className="text-sm">Your rating:</span>{[1,2,3,4,5].map((n) => <button type="button" key={n} onClick={() => setReviewRating(n)} aria-label={`${n} stars`}><Star size={22} className={reviewRating >= n ? "fill-amber-400 text-amber-400" : "text-gray-300"} /></button>)}</div><input value={reviewTitle} onChange={(e) => setReviewTitle(e.target.value)} maxLength={120} placeholder="Review title (optional)" className="w-full rounded-lg border p-3" /><textarea value={reviewComment} onChange={(e) => setReviewComment(e.target.value)} maxLength={2000} placeholder="Share your experience" className="w-full rounded-lg border p-3" rows={4} /><button disabled={reviewBusy} className="rounded-full bg-pink-600 px-6 py-3 text-white disabled:opacity-50">{reviewBusy ? "Submitting…" : "Submit review"}</button>{reviewMessage && <p className="text-sm text-pink-700">{reviewMessage}</p>}</form></>}</section>}
    </main>
  );
}
