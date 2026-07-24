import { useEffect, useState } from "react";
import {
  obsPublicFetch,
  obsPublicNewsDocumentUrl,
  obsPublicNewsImageUrl,
} from "../../../ims/obsApi";

function mapNewsItem(item) {
  if (!item?.id) return item;
  return {
    ...item,
    imageUrl: obsPublicNewsImageUrl(item.id),
    href:
      item.resourceType === "document"
        ? obsPublicNewsDocumentUrl(item.id)
        : item.href || "#",
  };
}

export function useHomePortalNews() {
  const [items, setItems] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    obsPublicFetch("/news")
      .then((payload) => {
        if (cancelled) return;
        const list = Array.isArray(payload?.items) ? payload.items.map(mapNewsItem) : [];
        setItems(list);
        setCount(payload?.count ?? list.length);
      })
      .catch(() => {
        if (!cancelled) {
          setItems([]);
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

  return { items, count, loading };
}
