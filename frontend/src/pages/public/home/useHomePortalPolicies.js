import { useEffect, useMemo, useState } from "react";
import { obsPublicFetch } from "../../../ims/obsApi";

const GREEN = "#006233";

export function mapPortalPolicyToVision(item) {
  return {
    id: item.slug,
    name: item.title,
    tag: item.tag || "Politique",
    color: GREEN,
    description: item.description || "",
    ministere: item.ministryLabel || "",
    horizon: item.strategicHorizon || "",
    href: item.href || "/politiques/domaines",
    indicateurs: (item.indicators || []).map((ind) => ({
      label: ind.label,
      value: ind.value,
      annee: ind.year || "",
    })),
  };
}

export function useHomePortalPolicies() {
  const [policies, setPolicies] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    obsPublicFetch("/policies/preview")
      .then((payload) => {
        if (cancelled) return;
        const list = Array.isArray(payload?.policies) ? payload.policies : [];
        setPolicies(list);
        setCount(payload?.count ?? list.length);
      })
      .catch(() => {
        if (!cancelled) {
          setPolicies([]);
          setCount(0);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visionData = useMemo(() => policies.map(mapPortalPolicyToVision), [policies]);

  return { policies, visionData, count, loading };
}
