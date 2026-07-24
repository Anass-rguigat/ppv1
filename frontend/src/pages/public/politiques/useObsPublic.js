import { useCallback, useEffect, useState } from "react";
import { obsPublicFetch } from "../../../ims/obsApi";

export function useObsNavigation() {
  const [nav, setNav] = useState({ domains: [], ministries: [] });
  const [years, setYears] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [navigation, referenceYears] = await Promise.all([
        obsPublicFetch("/navigation"),
        obsPublicFetch("/reference-years"),
      ]);
      setNav(navigation);
      setYears(referenceYears.map((y) => y.year));
    } catch (e) {
      setError(e);
      setNav({ domains: [], ministries: [] });
      setYears([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const defaultYear =
    years.includes(2024) ? 2024 : years[0] ?? new Date().getFullYear();

  return { nav, years, loading, error, refresh, defaultYear };
}

import {
  regionalIndicatorHasContent,
  regionalKpiHasContent,
} from "../../../ims/observatoire/regionalPublish";

function regionEntryIsSelectable(entry) {
  if (!entry || typeof entry !== "object") return false;
  if (typeof entry.hasContent === "boolean") return entry.hasContent;
  if (Boolean(entry.hasKpis) || Boolean(entry.hasIndicator)) return true;
  const kpis = Array.isArray(entry.kpis) ? entry.kpis : [];
  const inds = Array.isArray(entry.indicators) ? entry.indicators : [];
  return (
    kpis.some((k) => regionalKpiHasContent(k)) ||
    inds.some((ind) => regionalIndicatorHasContent(ind))
  );
}

export function normalizeRegionalWorkspace(rw) {
  if (!rw || typeof rw !== "object") return null;
  const regions = rw.regions && typeof rw.regions === "object" ? rw.regions : {};
  const linked =
    Array.isArray(rw.linkedRegionKeys) && rw.linkedRegionKeys.length
      ? rw.linkedRegionKeys
      : Object.keys(regions);
  let selectable =
    Array.isArray(rw.selectableRegionKeys) && rw.selectableRegionKeys.length
      ? rw.selectableRegionKeys
      : Array.isArray(rw.enabledRegionKeys) && rw.enabledRegionKeys.length
        ? rw.enabledRegionKeys
        : Object.keys(regions).filter((k) => regionEntryIsSelectable(regions[k]));
  return {
    ...rw,
    regions,
    linkedRegionKeys: linked,
    enabledRegionKeys: selectable,
    selectableRegionKeys: selectable,
  };
}

/** Portail public : afficher la carte seulement si ≥1 région a un KPI ou un graphique publié. */
export function regionalWorkspaceHasPublishedContent(rw) {
  const normalized = normalizeRegionalWorkspace(rw);
  return Boolean(normalized?.selectableRegionKeys?.length);
}

export function useObsPolicyBundle(slug, year) {
  const [bundle, setBundle] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!slug) {
      setBundle(null);
      return undefined;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    obsPublicFetch(`/policies/${encodeURIComponent(slug)}`, { year })
      .then((data) => {
        if (!cancelled) {
          setBundle({
            ...data,
            regionalWorkspace: normalizeRegionalWorkspace(data.regionalWorkspace),
            visibility: {
              ...data.visibility,
              regionalMap: regionalWorkspaceHasPublishedContent(data.regionalWorkspace),
            },
          });
        }
      })
      .catch((e) => {
        if (!cancelled) {
          setError(e);
          setBundle(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug, year]);

  return { bundle, loading, error };
}
