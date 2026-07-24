import { useEffect, useState } from "react";
import { obsPublicFetch } from "../../../ims/obsApi";

const FALLBACK = {
  policiesCount: null,
  ministriesCount: null,
  domainsCount: null,
  analysisToolsCount: 4,
  documentsCount: null,
};

export function useHomePortalStats() {
  const [stats, setStats] = useState(FALLBACK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    obsPublicFetch("/stats")
      .then((payload) => {
        if (!cancelled) setStats({ ...FALLBACK, ...payload });
      })
      .catch(() => {
        if (!cancelled) setStats(FALLBACK);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { stats, loading };
}

export function formatHomeStatValue(id, stats) {
  if (id === "tools") {
    const n = stats.analysisToolsCount ?? 4;
    return `${n}+`;
  }
  const key =
    id === "policies"
      ? "policiesCount"
      : id === "ministries"
        ? "ministriesCount"
        : id === "domains"
          ? "domainsCount"
          : "documentsCount";
  const n = stats[key];
  if (n == null) return "—";
  return String(n);
}
