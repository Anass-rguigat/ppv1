import { useEffect, useState } from "react";
import { obsPublicFetch } from "../../../ims/obsApi";

export function domainPolicyHref(domain) {
  if (!domain?.slug) return "/politiques/domaines";
  return `/politiques/domaines/${encodeURIComponent(domain.slug)}`;
}

export function useHomePortalDomains() {
  const [domains, setDomains] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    obsPublicFetch("/domains")
      .then((payload) => {
        if (cancelled) return;
        const list = Array.isArray(payload?.domains) ? payload.domains : [];
        setDomains(list);
        setCount(payload?.count ?? list.length);
      })
      .catch(() => {
        if (!cancelled) {
          setDomains([]);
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

  return { domains, count, loading };
}
