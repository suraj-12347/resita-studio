import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiData } from "../api/client";

export default function Login() {
  const { requestOtp, verifyOtp } = useAuth();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [challenge, setChallenge] = useState("");
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const nav = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next") || "/account";

  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await requestOtp({ email: email.trim().toLowerCase() });
      setChallenge(data.challengeId);
      setStep(2);
    } catch (err) {
      setError(err.message || "Unable to send OTP. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await verifyOtp({ challengeId: challenge, otp });
      const pending = localStorage.getItem("resita_pending_cart");
      if (pending) {
        const item = JSON.parse(pending);
        await apiData("/cart/items", {
          method: "POST",
          body: {
            productId: item.productId,
            ...(item.variantId ? { variantId: item.variantId } : {}),
            quantity: item.quantity || 1,
            customizations: item.customizations || [],
          },
        });
        localStorage.removeItem("resita_pending_cart");
        window.location.assign("/cart");
        return;
      }
      nav(next);
    } catch (err) {
      setError(err.message || "OTP verification failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#f4e3d9]/30 px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <p className="text-xs uppercase tracking-[.25em] text-pink-600">Resita Studio</p>
        <h1 className="mt-2 font-['Fraunces',serif] text-3xl">
          {step === 1 ? "Welcome back" : "Verify your email"}
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          {step === 1
            ? "Login to your Resita Studio account using email OTP."
            : `Enter the six-digit code sent to ${email}.`}
        </p>

        {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

        {step === 1 ? (
          <form onSubmit={send} className="mt-6 space-y-4">
            <label className="block text-sm font-medium">
              Email address
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-xl border border-gray-200 p-3 outline-none focus:border-pink-500"
                placeholder="you@example.com"
              />
            </label>
            <button disabled={busy} className="w-full rounded-full bg-pink-600 py-3 font-semibold text-white disabled:opacity-50">
              {busy ? "Sending..." : "Send login OTP"}
            </button>
            <p className="text-center text-sm text-gray-600">
              New to Resita Studio? <Link to="/register" className="font-semibold text-pink-600">Create an account</Link>
            </p>
          </form>
        ) : (
          <form onSubmit={verify} className="mt-6 space-y-4">
            <label className="block text-sm font-medium">
              6-digit OTP
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                className="mt-2 w-full rounded-xl border border-gray-200 p-3 tracking-[.4em] outline-none focus:border-pink-500"
              />
            </label>
            <button disabled={busy || otp.length !== 6} className="w-full rounded-full bg-pink-600 py-3 font-semibold text-white disabled:opacity-50">
              {busy ? "Verifying..." : "Verify & login"}
            </button>
            <button type="button" onClick={() => { setStep(1); setOtp(""); setChallenge(""); }} className="w-full text-sm text-pink-600">
              Use another email
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
