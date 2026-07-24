import { useCallback, useEffect, useState } from "react";
import { obsPublicFetch } from "../../../../ims/obsApi";
import { attachPortalContentLiveRefresh } from "../../../../ims/portalContentSync";

export function useObsInterdependencesNavigation() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const payload = await obsPublicFetch("/interdependences", { noCache: true });
      setData(payload);
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => attachPortalContentLiveRefresh("interdependances", refresh), [refresh]);

  return { data, loading, error, refresh };
}

export function useObsInterdependenceMatrix(policyId) {
  const [matrix, setMatrix] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!policyId) {
      setMatrix(null);
      setError(null);
      setLoading(false);
      return;
    }
    if (!silent) setLoading(true);
    try {
      const payload = await obsPublicFetch(`/interdependences/policies/${policyId}`, { noCache: true });
      setMatrix(payload);
      setError(null);
    } catch (e) {
      setMatrix(null);
      setError(e);
    } finally {
      if (!silent) setLoading(false);
    }
  }, [policyId]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    if (!policyId) return undefined;
    const onFocus = () => refresh({ silent: true });
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh({ silent: true });
    };

    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onFocus);

    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onFocus);
    };
  }, [policyId, refresh]);

  return { matrix, loading, error, refresh };
}
