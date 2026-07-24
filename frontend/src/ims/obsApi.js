import { apiFetch, getAccessToken, refreshAccessToken } from "./api";

const API_BASE = import.meta.env.VITE_IMS_API_URL || "http://localhost:5000/api";

export async function obsPublicFetch(path, { year, noCache = false } = {}) {
  const params = new URLSearchParams();
  if (year != null) params.set("year", String(year));
  if (noCache) params.set("_", String(Date.now()));
  const qs = params.toString() ? `?${params.toString()}` : "";
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);
  let res;
  try {
    res = await fetch(`${API_BASE}/obs/public${path}${qs}`, {
      credentials: "omit",
      cache: "no-store",
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || res.statusText || "Erreur portail public");
  }
  return res.json();
}

export function obsAdminFetch(path, options = {}) {
  return apiFetch(`/obs/admin${path}`, options);
}

/** Recharge uniquement la fiche PNE (national + carte régionale) pour tests portail public. */
export async function obsSeedPneDemo() {
  return obsAdminFetch("/seed/pne-demo", { method: "POST" });
}

/** Téléverse un PDF pour une fiche politique (retourne file_path, file_name). */
export async function obsAdminUploadDocumentPdf(policyId, file) {
  const form = new FormData();
  form.append("file", file);
  return obsAdminFetchMultipart(`/policies/${policyId}/documents/upload`, form, { method: "POST" });
}

export function obsPublicDocumentFileUrl(documentId) {
  if (!documentId) return "";
  return `${API_BASE}/obs/public/documents/${documentId}/file`;
}

export function obsPublicNewsImageUrl(itemId) {
  if (!itemId) return "";
  return `${API_BASE}/obs/public/news/${itemId}/image`;
}

export function obsPublicNewsDocumentUrl(itemId) {
  if (!itemId) return "";
  return `${API_BASE}/obs/public/news/${itemId}/document`;
}

export function obsPublicPortalAssetUrl(storedPath) {
  if (!storedPath) return "";
  const normalized = String(storedPath).replace(/^\//, "");
  if (normalized.startsWith("portal-content/")) {
    return `${API_BASE}/obs/public/page-content/asset?path=${encodeURIComponent(normalized)}`;
  }
  return "";
}

/** Téléverse une image CMS (logo, fond hero, etc.). */
export async function obsAdminUploadPortalAsset(pageKey, assetKey, file) {
  const form = new FormData();
  form.append("file", file);
  return obsAdminFetchMultipart(`/page-content/${pageKey}/assets/${assetKey}`, form, { method: "POST" });
}

/** Multipart admin (FormData) — ne pas envoyer Content-Type JSON. */
export async function obsAdminFetchMultipart(
  path,
  formData,
  { method = "POST", _retryAfterRefresh = false } = {},
) {
  const headers = {};
  const token = getAccessToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}/obs/admin${path}`, {
    method,
    headers,
    credentials: "include",
    body: formData,
  });

  if (res.status === 401 && !_retryAfterRefresh) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return obsAdminFetchMultipart(path, formData, { method, _retryAfterRefresh: true });
    }
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText || "Erreur");
  return data;
}
