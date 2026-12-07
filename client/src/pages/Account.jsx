
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound,
  MapPin,
  Package,
  LogOut,
  ArrowRight,
  Mail,
  Pencil,
  Sparkles,
  ShoppingBag,
  Clock3,
  CheckCircle2,
  ChevronRight,
  Camera,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import { apiData } from "../api/client";

export default function Account() {
  const { user, logout, refreshUser } = useAuth();
  const nav = useNavigate();

  const [profile, setProfile] = useState({
    name: user?.name || "",
  });

  const [addresses, setAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    apiData("/addresses")
      .then((d) => setAddresses(d.addresses || []))
      .catch(() => {});

    apiData("/orders?limit=5")
      .then((d) => setOrders(d.orders || d.items || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setProfile({ name: user?.name || "" });
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await apiData("/users/profile", {
        method: "PATCH",
        body: profile,
      });

      await refreshUser();
      setEditing(false);
      setError("Profile updated successfully!");
    } catch (x) {
      setError(x.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    nav("/");
  };

  const getStatus = (status) => {
    const value = String(status || "processing").toLowerCase();

    if (["delivered", "completed"].includes(value)) {
      return "bg-green-50 text-green-700";
    }

    if (["cancelled", "failed"].includes(value)) {
      return "bg-red-50 text-red-600";
    }

    if (["confirmed", "shipped", "out_for_delivery"].includes(value)) {
      return "bg-blue-50 text-blue-700";
    }

    return "bg-amber-50 text-amber-700";
  };

  return (
    <main className="min-h-screen bg-[#faf5f3] pb-16">

      {/* Hero */}
      {/* <section className="relative overflow-hidden bg-[#24151d] px-5 py-12 text-white md:py-16">
        <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-pink-500/20 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-rose-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-6xl">
          <div className="mb-4 flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-pink-300">
            <Sparkles size={15} />
            Resita Studio
          </div>

          <h1 className="font-['Fraunces',serif] text-4xl md:text-5xl">
            My Account<span className="text-pink-400">.</span>
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-6 text-white/60">
            Your little corner of creativity. Manage your profile,
            discover your orders and keep your details updated.
          </p>
        </div>
      </section> */}

      <div className="mx-auto -mt-5 max-w-6xl px-4 pt-10">

        {/* Profile overview */}
        <section className="relative rounded-3xl border border-[#f1e5e2] bg-white p-6 shadow-[0_15px_50px_rgba(40,20,30,0.06)] md:flex md:items-center md:justify-between md:p-8">

          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#f9dce7] to-[#f4e3d9] text-3xl font-semibold text-[#b83268]">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>

            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-[0.2em] text-[#bb6b88]">
                Welcome back
              </p>

              <h2 className="font-['Fraunces',serif] text-2xl text-[#281923]">
                {user?.name || "Resita Customer"}
              </h2>

              <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                <Mail size={14} />
                {user?.email}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              setEditing(!editing);
              setError("");
            }}
            className="mt-6 flex items-center justify-center gap-2 rounded-full border border-[#e9cbd6] px-5 py-3 text-sm font-medium text-[#b83268] transition hover:bg-[#fff1f6] md:mt-0"
          >
            <Pencil size={15} />
            {editing ? "Cancel editing" : "Edit profile"}
          </button>
        </section>

        {/* Main layout */}
        <div className="mt-8 grid gap-7 lg:grid-cols-[1fr_1.6fr]">

          {/* Left column */}
          <div className="space-y-7">

            {/* Profile form */}
            <section className="rounded-3xl border border-[#f1e5e2] bg-white p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-xl bg-[#fff0f5] p-3 text-[#c33b70]">
                  <UserRound size={20} />
                </div>

                <div>
                  <h3 className="font-semibold text-[#281923]">
                    Personal Information
                  </h3>
                  <p className="text-xs text-gray-400">
                    Your account details
                  </p>
                </div>
              </div>

              <form onSubmit={save}>
                <label className="mb-2 block text-xs font-medium text-gray-500">
                  Full Name
                </label>

                <input
                  value={profile.name}
                  readOnly={!editing}
                  onChange={(e) =>
                    setProfile({ name: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#eee2e0] bg-[#fcfaf9] px-4 py-3 text-sm outline-none transition focus:border-pink-400"
                />

                <label className="mb-2 mt-5 block text-xs font-medium text-gray-500">
                  Email Address
                </label>

                <div className="flex items-center gap-3 rounded-xl border border-[#eee2e0] bg-[#fcfaf9] px-4 py-3 text-sm text-gray-500">
                  <Mail size={16} />
                  <span className="truncate">{user?.email}</span>
                </div>

                {editing && (
                  <button
                    disabled={saving}
                    className="mt-5 w-full rounded-full bg-[#c93670] py-3 text-sm font-semibold text-white transition hover:bg-[#a9275a] disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                )}

                {error && (
                  <p className={`mt-4 text-sm ${
                    error.includes("successfully")
                      ? "text-green-600"
                      : "text-red-500"
                  }`}>
                    {error}
                  </p>
                )}
              </form>
            </section>

            {/* Addresses */}
            <section className="rounded-3xl border border-[#f1e5e2] bg-white p-6">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-[#fff0f5] p-3 text-[#c33b70]">
                    <MapPin size={20} />
                  </div>

                  <div>
                    <h3 className="font-semibold text-[#281923]">
                      Saved Addresses
                    </h3>
                    <p className="text-xs text-gray-400">
                      Your delivery locations
                    </p>
                  </div>
                </div>

                <span className="rounded-full bg-[#fff0f5] px-3 py-1 text-xs text-[#b83268]">
                  {addresses.length}
                </span>
              </div>

              {addresses.length ? (
                <div className="space-y-3">
                  {addresses.map((a) => (
                    <div
                      key={a._id}
                      className="rounded-2xl border border-[#f1e5e2] bg-[#fcfaf9] p-4"
                    >
                      <p className="mb-2 text-sm font-semibold text-[#281923]">
                        {a.recipientName}
                      </p>

                      <p className="text-sm leading-6 text-gray-500">
                        {a.addressLine1}, {a.city}, {a.pincode}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl bg-[#fcf7f7] px-4 py-8 text-center">
                  <MapPin className="mx-auto mb-3 text-[#d18ca5]" size={28} />
                  <p className="text-sm font-medium text-[#49333e]">
                    No saved addresses yet
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Add your delivery address during checkout.
                  </p>
                </div>
              )}
            </section>
          </div>

          {/* Right column */}
          <div className="space-y-7">

            {/* Quick stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-3xl bg-[#f3dce5] p-5">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/70 text-[#b83268]">
                  <ShoppingBag size={20} />
                </div>

                <p className="text-3xl font-semibold text-[#55253c]">
                  {orders.length}
                </p>

                <p className="mt-1 text-xs text-[#85516a]">
                  Recent Orders
                </p>
              </div>

              <div className="rounded-3xl bg-[#f1e5d9] p-5">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-white/70 text-[#95684d]">
                  <MapPin size={20} />
                </div>

                <p className="text-3xl font-semibold text-[#573b2d]">
                  {addresses.length}
                </p>

                <p className="mt-1 text-xs text-[#90725f]">
                  Saved Addresses
                </p>
              </div>
            </div>

            {/* Orders */}
            <section className="rounded-3xl border border-[#f1e5e2] bg-white p-6 md:p-7">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="mb-1 text-xs uppercase tracking-[0.2em] text-[#c07894]">
                    Your purchases
                  </p>

                  <h3 className="font-['Fraunces',serif] text-2xl text-[#281923]">
                    Recent Orders
                  </h3>
                </div>

                <Link
                  to="/orders"
                  className="flex items-center gap-1 text-xs font-semibold text-[#bd326b] hover:underline"
                >
                  View All <ArrowRight size={14} />
                </Link>
              </div>

              {orders.length ? (
                <div>
                  {orders.map((o) => {
                    const status = String(
                      o.orderStatus || o.status || "processing"
                    ).replaceAll("_", " ");

                    return (
                      <Link
                        key={o._id}
                        to={`/orders/${o._id}`}
                        className="group flex items-center justify-between gap-3 border-t border-[#f3eae8] py-5 transition hover:bg-[#fffafa]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fff0f5] text-[#c33b70]">
                            <Package size={19} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#34232c]">
                              {o.orderNumber || o._id}
                            </p>

                            <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                              <Clock3 size={12} />
                              Order details
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          <span className={`rounded-full px-3 py-1.5 text-[10px] font-semibold capitalize ${getStatus(status)}`}>
                            {status}
                          </span>

                          <ChevronRight
                            size={16}
                            className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-[#c33b70]"
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl bg-[#fcf7f7] px-5 py-12 text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#f7e4ec] text-[#c33b70]">
                    <ShoppingBag size={26} />
                  </div>

                  <h4 className="font-['Fraunces',serif] text-xl text-[#34232c]">
                    No orders yet
                  </h4>

                  <p className="mx-auto mt-2 max-w-xs text-sm text-gray-400">
                    Your next favourite handmade creation is waiting for you.
                  </p>

                  <Link
                    to="/"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#c93670] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#a9275a]"
                  >
                    Explore Collection <ArrowRight size={15} />
                  </Link>
                </div>
              )}
            </section>

            {/* Logout */}
            <button
              onClick={handleLogout}
              className="group flex w-full items-center justify-between rounded-2xl border border-red-100 bg-white p-5 text-left transition hover:border-red-200 hover:bg-red-50"
            >
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-red-50 p-3 text-red-500">
                  <LogOut size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    Sign Out
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Logout from your account
                  </p>
                </div>
              </div>

              <ArrowRight
                size={18}
                className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-red-500"
              />
            </button>

          </div>
        </div>

        {/* Footer note */}
        <div className="mt-10 flex items-center justify-center gap-2 text-center text-xs text-[#b18b9b]">
          <Sparkles size={13} />
          Made with love, from Resita Studio
        </div>

      </div>
    </main>
  );
}
