import { cleanupExpiredOtps } from "./cleanupExpiredOtps.js";
import { cleanupExpiredSessions } from "./cleanupExpiredSessions.js";
import { expirePendingOrders } from "./expirePendingOrders.js";
import { cleanupExpiredCouponReservationsJob } from "./cleanupExpiredCouponReservations.js";

let interval = null;
let running = false;

export const runBackgroundJobs = async () => {
  if (running) return;
  running = true;
  try {
    const [otps, sessions, orders, coupons] = await Promise.all([
      cleanupExpiredOtps(),
      cleanupExpiredSessions(),
      expirePendingOrders(),
      cleanupExpiredCouponReservationsJob(),
    ]);
    if (otps || sessions || orders || coupons) {
      console.info("[jobs] cleanup completed", { expiredOtps: otps, expiredSessions: sessions, expiredOrders: orders, recoveredCouponReservations: coupons });
    }
  } catch (error) {
    console.error("[jobs] cleanup cycle failed:", error.message);
  } finally {
    running = false;
  }
};

export const startBackgroundJobs = () => {
  if (interval) return;
  // Run once after startup, then every minute. MongoDB TTL indexes remain
  // the fallback for OTP/session expiry if this process is stopped.
  runBackgroundJobs();
  interval = setInterval(runBackgroundJobs, 60 * 1000);
  interval.unref?.();
  console.info("[jobs] background cleanup started (60s interval)");
};

export const stopBackgroundJobs = () => {
  if (interval) clearInterval(interval);
  interval = null;
};
