const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1").replace(/\/$/, "");

const readToken = () => sessionStorage.getItem("resita_admin_access_token");
const readRefresh = () => sessionStorage.getItem("resita_admin_refresh_token");

async function request(path, options = {}, retry = true) {
  const headers = new Headers(options.headers || {});
  const isForm = options.body instanceof FormData;
  if (!isForm && options.body !== undefined) headers.set("Content-Type", "application/json");
  const token = readToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  let response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });

  if (response.status === 401 && retry && readRefresh() && !path.startsWith("/auth/refresh")) {
    const refreshResponse = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: readRefresh() }),
    });
    const refreshPayload = await refreshResponse.json().catch(() => ({}));
    if (refreshResponse.ok && refreshPayload?.data?.accessToken) {
      sessionStorage.setItem("resita_admin_access_token", refreshPayload.data.accessToken);
      if (refreshPayload.data.refreshToken) sessionStorage.setItem("resita_admin_refresh_token", refreshPayload.data.refreshToken);
      return request(path, options, false);
    }
    sessionStorage.removeItem("resita_admin_access_token");
    sessionStorage.removeItem("resita_admin_refresh_token");
    window.dispatchEvent(new Event("resita-admin-session-expired"));
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success === false) {
    const message = payload.message || payload.errors?.[0]?.message || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    error.payload = payload;
    throw error;
  }
  return payload;
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: "POST", body: body instanceof FormData ? body : JSON.stringify(body ?? {}) }),
  patch: (path, body) => request(path, { method: "PATCH", body: body instanceof FormData ? body : JSON.stringify(body ?? {}) }),
  delete: (path) => request(path, { method: "DELETE" }),
};
export { API_BASE_URL };
