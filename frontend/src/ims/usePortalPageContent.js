import { useCallback, useEffect, useState } from "react";

import { obsPublicFetch, obsPublicPortalAssetUrl } from "./obsApi";
import { attachPortalContentLiveRefresh, notifyPortalContentUpdated } from "./portalContentSync";

let cache = null;
let inflight = null;

async function loadAllPageContent({ force = false } = {}) {
  if (!force && cache) return cache;
  if (inflight) return inflight;
  inflight = obsPublicFetch("/page-content", { noCache: true })
    .then((data) => {
      cache = data || {};
      inflight = null;
      return cache;
    })
    .catch((err) => {
      inflight = null;
      throw err;
    });
  return inflight;
}

export function invalidatePortalPageContentCache() {
  cache = null;
}

export { notifyPortalContentUpdated };

export function usePortalPageContent(pageKey) {
  const [content, setContent] = useState(() => (cache?.[pageKey] ? cache[pageKey] : null));
  const [loading, setLoading] = useState(!cache?.[pageKey]);
  const [error, setError] = useState(null);

  const refresh = useCallback(async ({ force = false, silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const all = await loadAllPageContent({ force });
      setContent(all?.[pageKey] ?? null);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [pageKey]);

  useEffect(() => {
    refresh({ force: !cache?.[pageKey], silent: Boolean(cache?.[pageKey]) });
  }, [refresh]);

  useEffect(() => attachPortalContentLiveRefresh(pageKey, refresh), [pageKey, refresh]);

  return { content, loading, error, refresh };
}

export function usePortalPageContentBundle() {
  const [pages, setPages] = useState(cache || {});
  const [loading, setLoading] = useState(!cache);
  const [error, setError] = useState(null);

  const refresh = useCallback(async ({ force = false, silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const all = await loadAllPageContent({ force });
      setPages(all || {});
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh({ force: !cache, silent: Boolean(cache) });
  }, [refresh]);

  useEffect(() => attachPortalContentLiveRefresh(null, refresh), [refresh]);

  return { pages, loading, error, refresh };
}

export function resolvePortalAssetUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const managed = obsPublicPortalAssetUrl(path);
  if (managed) return managed;
  const API_BASE = import.meta.env.VITE_IMS_API_URL || "http://localhost:5000/api";
  if (path.startsWith("uploads/")) return `${API_BASE.replace(/\/api\/?$/, "")}/${path}`;
  return path;
}
