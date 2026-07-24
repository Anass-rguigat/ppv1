const API_BASE = import.meta.env.VITE_IMS_API_URL || "http://localhost:5000/api";

let accessToken = null;

/** Une seule requête refresh à la fois (évite rotations JWT concurrentes). */
let refreshPromise = null;

function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(";").shift();
  return null;
}

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

/**
 * Renouvelle l'access token via le cookie refresh (httpOnly) + jeton CSRF en lecture JS.
 * Requis lorsque JWT_COOKIE_CSRF_PROTECT est activé côté API.
 */
export async function refreshAccessToken(options = {}) {
  const timeoutMs = options.timeoutMs ?? 0;
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshCsrf = getCookie("csrf_refresh_token");
    const headers = {};
    if (refreshCsrf) headers["X-CSRF-TOKEN"] = refreshCsrf;

    const controller = timeoutMs > 0 ? new AbortController() : null;
    const timeoutId =
      controller &&
      setTimeout(() => {
        controller.abort();
      }, timeoutMs);

    try {
      const refresh = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        credentials: "include",
        headers,
        signal: controller?.signal,
      });

      if (!refresh.ok) return false;

      const payload = await refresh.json().catch(() => ({}));
      if (payload.access_token) setAccessToken(payload.access_token);
      return Boolean(payload.access_token);
    } catch {
      return false;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
    }
  })().finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

export async function apiFetch(path, options = {}) {
  const retryAfterRefresh = Boolean(options._retryAfterRefresh);
  const { _retryAfterRefresh: _, ...fetchOpts } = options;

  const headers = {
    "Content-Type": "application/json",
    ...(fetchOpts.headers || {}),
  };
  if (path === "/auth/refresh" || path === "/auth/logout") {
    const refreshCsrf = getCookie("csrf_refresh_token");
    if (refreshCsrf) headers["X-CSRF-TOKEN"] = refreshCsrf;
  }
  if (accessToken && path !== "/auth/login") {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...fetchOpts,
    headers,
    credentials: "include",
  });

  if (
    response.status === 401 &&
    !retryAfterRefresh &&
    path !== "/auth/refresh" &&
    path !== "/auth/login"
  ) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return apiFetch(path, { ...options, _retryAfterRefresh: true });
    }
  }

  if (!response.ok) {
    if (path === "/auth/logout") {
      return { message: "Logged out (client-forced)" };
    }
    const err = await response.json().catch(() => ({ error: "Request failed" }));
    const details =
      err.details && typeof err.details === "object"
        ? JSON.stringify(err.details)
        : err.details;
    const msg = err.error || err.message || "Request failed";
    const e = new Error(details ? `${msg}: ${details}` : msg);
    e.status = response.status;
    e.code = err.code;
    e.fieldErrors = err.fieldErrors;
    throw e;
  }

  const ct = response.headers.get("Content-Type") || "";
  if (ct.includes("application/json")) {
    return response.json();
  }
  return response.text();
}
