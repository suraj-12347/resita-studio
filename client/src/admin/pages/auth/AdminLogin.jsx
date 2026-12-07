
import { useEffect, useState } from "react";
import {
  ArrowRight,
  KeyRound,
  Mail,
  Sparkles,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "../../context/AdminAuthContext";
import {
  ErrorBox,
  SuccessBox,
} from "../../components/common/Feedback";
import logo from "../../../images/logo.png";

export default function AdminLogin() {
  const { requestOtp, verifyOtp, user } = useAdminAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState("");
  const [challengeId, setChallenge] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (user?.role === "admin") {
      nav("/admin", { replace: true });
    }
  }, [user, nav]);

  const send = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const r = await requestOtp(email);
      setChallenge(r.data?.challengeId || "");
      setStep("otp");
      setNotice("Verification code sent. Check your inbox.");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      await verifyOtp({ challengeId, otp });
      nav("/admin", { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="min-h-screen grid lg:grid-cols-2 bg-[#f4e3d9] text-[#21111c] font-sans">

      {/* LEFT BRAND SECTION */}
      <section className="relative hidden lg:flex min-h-screen flex-col justify-between overflow-hidden px-12 xl:px-20 py-12 bg-[radial-gradient(circle_at_85%_80%,#f8c7d8_0%,transparent_38%),#f4e3d9]">

        {/* Decorative circles */}
        <div className="absolute -right-44 top-[12%] h-[400px] w-[400px] rounded-full border border-[#d52b77]/15 pointer-events-none" />
        <div className="absolute -right-28 top-[19%] h-[280px] w-[280px] rounded-full border border-[#d52b77]/15 pointer-events-none" />

        {/* Branding */}
        <div className="relative z-10">
          <img
            src={logo}
            alt="Resita Studio"
            className="w-44 h-auto object-contain"
          />
          <span className="block mt-2 text-[9px] tracking-[4px] font-semibold text-[#9c5675]">
            ADMINISTRATION
          </span>
        </div>

        {/* Main Content */}
        <div className="relative z-10 max-w-xl">

          <span className="inline-flex items-center gap-2 mb-8 text-[10px] tracking-[3px] font-semibold text-[#ad3269]">
            <Sparkles size={15} />
            CREATIVITY MEETS COMMERCE
          </span>

          <h1 className="font-serif text-6xl xl:text-[76px] leading-[1.12] tracking-[-2px] font-normal">
            Every detail
            <br />
            tells a <em className="text-[#d52b77]">story.</em>
          </h1>

          <p className="mt-7 max-w-sm text-[15px] leading-8 text-[#755b68]">
            A dedicated space to manage the art,
            the orders and everything that makes
            Resita Studio special.
          </p>

          <div className="flex items-center gap-4 mt-12 text-xs tracking-wide text-[#805b6e]">
            <span className="w-9 h-px bg-[#d52b77]" />
            Thoughtfully made. Beautifully managed.
          </div>

        </div>

        <div className="relative z-10 text-[9px] tracking-[3px] text-[#a17c8d]">
          RESITA STUDIO · EST. WITH CREATIVITY
        </div>
      </section>

      {/* RIGHT LOGIN SECTION */}
      <section className="relative flex min-h-screen flex-col items-center justify-center bg-[#fdf9f6] px-6 py-12 sm:px-10">

        <div className="w-full max-w-[420px]">

          {/* Mobile Logo */}
          <div className="lg:hidden flex justify-center mb-12">
            <img
              src={logo}
              alt="Resita Studio"
              className="w-40 h-auto object-contain"
            />
          </div>

          {/* Top Icon */}
          <div className="flex items-center justify-between mb-12">

            <div className="flex h-[54px] w-[54px] items-center justify-center rounded-2xl bg-[#f8e5ed] text-[#d52b77]">
              {step === "email" ? (
                <KeyRound size={24} />
              ) : (
                <Mail size={24} />
              )}
            </div>

            <span className="text-[9px] font-semibold tracking-[2px] text-[#b49ba7]">
              {step === "email"
                ? "01 / SECURE ACCESS"
                : "02 / VERIFICATION"}
            </span>

          </div>

          {/* Heading */}
          <div>

            <span className="text-[10px] font-semibold tracking-[3px] text-[#d52b77]">
              ADMIN WORKSPACE
            </span>

            <h2 className="mt-4 font-serif text-[44px] sm:text-[50px] leading-tight tracking-[-1.5px] text-[#21111c]">
              {step === "email" ? (
                <>
                  Welcome <em className="text-[#d52b77]">back.</em>
                </>
              ) : (
                <>
                  One last <em className="text-[#d52b77]">step.</em>
                </>
              )}
            </h2>

            <p className="mt-4 mb-9 max-w-sm text-[13px] leading-7 text-[#927d87]">
              {step === "email"
                ? "Sign in to your creative workspace using your administrator email."
                : `We've sent a verification code to ${email}. Enter it below to continue.`}
            </p>

          </div>

          {/* Feedback */}
          <div className="mb-4">
            <ErrorBox error={error} />
            <SuccessBox>{notice}</SuccessBox>
          </div>

          {/* EMAIL FORM */}
          {step === "email" ? (

            <form onSubmit={send} className="flex flex-col gap-4">

              <label
                htmlFor="admin-email"
                className="text-[10px] font-semibold tracking-[1.5px] text-[#49323e]"
              >
                EMAIL ADDRESS
              </label>

              <div className="flex h-[58px] items-center gap-3 rounded-lg border border-[#eadde2] bg-white px-4 transition-all focus-within:border-[#d52b77] focus-within:ring-4 focus-within:ring-[#d52b77]/5">

                <Mail size={18} className="shrink-0 text-[#bd8ba2]" />

                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@resitastudio.com"
                  className="h-full w-full min-w-0 bg-transparent text-[13px] text-[#21111c] outline-none placeholder:text-[#c5b6be]"
                />

              </div>

              <button
                type="submit"
                disabled={busy}
                className="group mt-3 flex h-14 w-full items-center justify-between rounded-lg bg-[#d52b77] px-5 text-[13px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#b91f62] hover:shadow-lg hover:shadow-[#d52b77]/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>
                  {busy ? "Sending code..." : "Continue with email"}
                </span>
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>

            </form>

          ) : (

            /* OTP FORM */
            <form onSubmit={verify} className="flex flex-col gap-4">

              <label
                htmlFor="admin-otp"
                className="text-[10px] font-semibold tracking-[1.5px] text-[#49323e]"
              >
                VERIFICATION CODE
              </label>

              <input
                id="admin-otp"
                className="h-[65px] w-full rounded-lg border border-[#eadde2] bg-white text-center text-2xl font-semibold tracking-[13px] text-[#21111c] outline-none transition-all placeholder:text-[#d9cbd2] focus:border-[#d52b77] focus:ring-4 focus:ring-[#d52b77]/5"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                minLength={6}
                required
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, ""))
                }
                placeholder="000000"
              />

              <button
                type="submit"
                disabled={busy || otp.length !== 6}
                className="group mt-3 flex h-14 w-full items-center justify-between rounded-lg bg-[#d52b77] px-5 text-[13px] font-semibold text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#b91f62] hover:shadow-lg hover:shadow-[#d52b77]/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span>
                  {busy ? "Verifying..." : "Verify and sign in"}
                </span>
                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </button>

              <button
                type="button"
                className="flex items-center justify-center gap-2 py-3 text-xs text-[#9b7186] transition-colors hover:text-[#d52b77]"
                onClick={() => {
                  setStep("email");
                  setOtp("");
                  setError("");
                  setNotice("");
                }}
              >
                <ArrowLeft size={15} />
                Use a different email
              </button>

            </form>

          )}

          {/* Security Footer */}
          <div className="mt-12 flex items-center justify-center gap-2 border-t border-[#eee4e8] pt-6 text-[11px] text-[#a48f99]">
            <ShieldCheck size={16} className="text-[#d52b77]" />
            Protected access · Administrators only
          </div>

        </div>

        {/* Copyright */}
        <div className="mt-12 text-center text-[10px] text-[#b6a5ae]">
          © {new Date().getFullYear()} Resita Studio. Made with creativity.
        </div>

      </section>

    </main>
  );
}
