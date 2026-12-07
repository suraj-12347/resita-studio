import React, { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Star } from "lucide-react";
import { apiData, money, mediaUrl } from "../api/client";

const getId = (value) => String(value?._id || value?.id || value || "");
const productPath = (item) => {
  const product = item?.product;
  const id = getId(product) || getId(item?.productId);
  const slug = product && typeof product === "object" ? product.slug : item?.productSlug;
  return id ? `/products/${slug || id}` : "/products";
};

export default function OrderDetails() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [myReviews, setMyReviews] = useState([]);
  const [error, setError] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [reviewBusy, setReviewBusy] = useState("");
  const [reviewForms, setReviewForms] = useState({});
  const [reviewMessages, setReviewMessages] = useState({});

  const load = useCallback(async () => {
    setError("");
    const data = await apiData(`/orders/${orderId}`);
    setOrder(data.order || data);
  }, [orderId]);

  const loadReviews = useCallback(async () => {
    try {
      const data = await apiData("/reviews/mine?page=1&limit=100");
      setMyReviews(data.reviews || data.items || []);
    } catch {
      // Review submission remains protected by the backend even if this list fails.
    }
  }, []);

  useEffect(() => {
    load().catch((e) => setError(e.message));
    loadReviews();
  }, [load, loadReviews]);

  const cancel = async () => {
    if (reason.trim().length < 3) {
      setError("Please enter a cancellation reason (at least 3 characters).");
      return;
    }
    setBusy(true);
    try {
      await apiData(`/orders/${orderId}/cancel`, { method: "PATCH", body: { reason } });
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const updateForm = (productId, patch) => {
    setReviewForms((current) => ({
      ...current,
      [productId]: { rating: 5, title: "", comment: "", ...current[productId], ...patch },
    }));
  };

  const submitReview = async (item, productId) => {
    const form = reviewForms[productId] || { rating: 5, title: "", comment: "" };
    if (!form.title.trim() && !form.comment.trim()) {
      setReviewMessages((s) => ({ ...s, [productId]: "Please add a title or write a few words about the product." }));
      return;
    }
    setReviewBusy(productId);
    try {
      await apiData("/reviews", {
        method: "POST",
        body: { productId, orderId, rating: Number(form.rating), title: form.title.trim(), comment: form.comment.trim() },
      });
      setReviewMessages((s) => ({ ...s, [productId]: "Review submitted. It will appear publicly after admin approval." }));
      await loadReviews();
    } catch (e) {
      setReviewMessages((s) => ({ ...s, [productId]: e.message }));
    } finally {
      setReviewBusy("");
    }
  };

  if (error && !order) return <main className="p-16 text-center text-rose-600">{error}</main>;
  if (!order) return <main className="p-16 text-center">Loading order…</main>;

  const canCancel = ["pending", "pending_payment", "confirmed"].includes(order.orderStatus) && order.paymentStatus !== "paid";
  const delivered = order.orderStatus === "delivered";
  const reviewedProductIds = new Set(
    myReviews.filter((r) => getId(r.order) === orderId).map((r) => getId(r.product))
  );
  const renderedProductIds = new Set();

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/orders" className="text-sm text-pink-600">← My orders</Link>
      <h1 className="mt-3 font-[\'Fraunces\',serif] text-4xl">Order details</h1>
      <section className="mt-6 rounded-2xl bg-white p-6">
        <div className="flex flex-wrap justify-between gap-3">
          <div><p className="text-sm text-gray-500">Order number</p><b>{order.orderNumber}</b></div>
          <div className="capitalize">{String(order.orderStatus).replaceAll("_", " ")}</div>
        </div>
        <div className="mt-5 space-y-5">
          {(order.items || []).map((item, index) => {
            const productId = getId(item.product) || getId(item.productId);
            const href = productPath(item);
            const alreadyReviewed = productId && reviewedProductIds.has(productId);
            const duplicateLine = productId && renderedProductIds.has(productId);
            if (productId) renderedProductIds.add(productId);
            const review = myReviews.find((r) => getId(r.order) === orderId && getId(r.product) === productId);
            const image = item.product && typeof item.product === "object"
              ? mediaUrl(item.product.images?.[0]?.url || item.product.images?.[0]) : "";
            return (
              <div key={item._id || `${productId}-${index}`} className="border-t pt-4">
                <div className="flex items-center justify-between gap-3">
                  <Link to={href} className="flex min-w-0 items-center gap-3 group">
                    {image && <img src={image} alt={item.productName} className="h-16 w-16 rounded-lg object-cover" />}
                    <div className="min-w-0">
                      <b className="text-[#21111c] group-hover:text-pink-600">{item.productName || item.product?.name || "View product"}</b>
                      <p className="text-xs text-gray-500">Qty {item.quantity} {item.variantName || ""}</p>
                      <span className="text-xs text-pink-600 underline">View product details</span>
                    </div>
                  </Link>
                  <b className="shrink-0">{money(item.totalPrice)}</b>
                </div>
                {delivered && productId && !duplicateLine && (
                  <div className="mt-4 rounded-xl border border-pink-100 bg-[#fff8fb] p-4">
                    {alreadyReviewed ? (
                      <div>
                        <div className="flex items-center gap-2 text-sm font-semibold text-green-700">
                          <Star size={16} fill="currentColor" /> Review submitted
                        </div>
                        <p className="mt-1 text-sm text-gray-600">{review?.status === "approved" ? "Your review is approved and visible on the product page." : review?.status === "rejected" ? "Your review was not approved. Please contact support if you need help." : "Your review is awaiting admin approval."}</p>
                        <Link to={href} className="mt-2 inline-block text-sm text-pink-600 underline">See product and reviews</Link>
                      </div>
                    ) : (
                      <>
                        <h3 className="font-semibold">Rate this product</h3>
                        <div className="mt-2 flex gap-1" aria-label="Choose rating">
                          {[1, 2, 3, 4, 5].map((rating) => (
                            <button type="button" key={rating} onClick={() => updateForm(productId, { rating })} aria-label={`${rating} stars`} className="p-1">
                              <Star size={23} className={(reviewForms[productId]?.rating || 5) >= rating ? "fill-amber-400 text-amber-400" : "text-gray-300"} />
                            </button>
                          ))}
                        </div>
                        <input value={reviewForms[productId]?.title || ""} onChange={(e) => updateForm(productId, { title: e.target.value })} maxLength={120} placeholder="Review title (optional)" className="mt-3 w-full rounded-lg border bg-white p-3 text-sm" />
                        <textarea value={reviewForms[productId]?.comment || ""} onChange={(e) => updateForm(productId, { comment: e.target.value })} maxLength={2000} rows={3} placeholder="How was this product?" className="mt-2 w-full rounded-lg border bg-white p-3 text-sm" />
                        <button type="button" disabled={reviewBusy === productId} onClick={() => submitReview(item, productId)} className="mt-3 rounded-full bg-[#e90d70] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50">{reviewBusy === productId ? "Submitting…" : "Submit review"}</button>
                        {reviewMessages[productId] && <p className="mt-2 text-sm text-pink-700">{reviewMessages[productId]}</p>}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="mt-5 space-y-2 border-t pt-4 text-sm">
          <div className="flex justify-between"><span>Payment</span><span>{order.paymentMethod} · {order.paymentStatus}</span></div>
          <div className="flex justify-between text-lg font-bold"><span>Total</span><span>{money(order.totalAmount)}</span></div>
        </div>
        {order.trackingNumber && <p className="mt-4 text-sm">{order.shippingProvider || "Courier"} tracking: <b>{order.trackingNumber}</b></p>}
      </section>
      {canCancel && <section className="mt-5 rounded-2xl bg-white p-6"><h2 className="font-semibold">Cancel order</h2><textarea value={reason} onChange={(e) => setReason(e.target.value)} className="mt-3 w-full rounded-lg border p-3" placeholder="Reason for cancellation"/><button disabled={busy} onClick={cancel} className="mt-3 rounded-full border border-rose-500 px-5 py-2 text-rose-600">{busy ? "Cancelling…" : "Cancel order"}</button></section>}
      {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}
    </main>
  );
}
