import { useCallback, useEffect, useState } from "react";
import { obsPublicFetch } from "../../../../ims/obsApi";
import { attachPortalContentLiveRefresh } from "../../../../ims/portalContentSync";

export function useObsCartography() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const payload = await obsPublicFetch("/cartography", { noCache: true });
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

  useEffect(() => attachPortalContentLiveRefresh("cartographie", refresh), [refresh]);

  return { data, loading, error, refresh };
}
