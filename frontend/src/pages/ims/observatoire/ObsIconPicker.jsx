import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  filterMaterialIcons,
  getMaterialIconCatalogSync,
  getMaterialIconLabelFr,
  loadMaterialIconCatalog,
  resolveMaterialIconId,
} from "../../../ims/observatoire/materialIconCatalog";
import "./obsIconPicker.css";

const INITIAL_RENDER_CAP = 240;
const PANEL_WIDTH = 440;
const PANEL_MAX_HEIGHT = 400;

/**
 * Sélecteur d’icône Material Symbols — catalogue complet + libellés français.
 */
export default function ObsIconPicker({
  value = "",
  onChange,
  label = "Icône",
  defaultIcon = "insights",
  className = "",
}) {
  const listId = useId();
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const gridRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [catalog, setCatalog] = useState(() => getMaterialIconCatalogSync());
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [renderLimit, setRenderLimit] = useState(INITIAL_RENDER_CAP);
  const [panelStyle, setPanelStyle] = useState(null);

  const iconId = resolveMaterialIconId(value, defaultIcon);
  const labelFr = getMaterialIconLabelFr(iconId, catalog);

  const updatePanelPosition = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(PANEL_WIDTH, window.innerWidth - 24);
    let left = Math.min(rect.left, window.innerWidth - width - 12);
    left = Math.max(12, left);
    const spaceBelow = window.innerHeight - rect.bottom - 16;
    const spaceAbove = rect.top - 16;
    const height = Math.min(PANEL_MAX_HEIGHT, Math.max(spaceBelow, spaceAbove));
    const placeAbove = spaceBelow < 280 && spaceAbove > spaceBelow;
    const top = placeAbove ? Math.max(12, rect.top - height - 8) : rect.bottom + 8;
    setPanelStyle({ left, top, width, height });
  };

  useLayoutEffect(() => {
    if (!open) {
      setPanelStyle(null);
      return undefined;
    }
    updatePanelPosition();
    window.addEventListener("resize", updatePanelPosition);
    window.addEventListener("scroll", updatePanelPosition, true);
    return () => {
      window.removeEventListener("resize", updatePanelPosition);
      window.removeEventListener("scroll", updatePanelPosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (catalog?.length) return undefined;
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    loadMaterialIconCatalog()
      .then((icons) => {
        if (!cancelled) setCatalog(icons);
      })
      .catch((e) => {
        if (!cancelled) setLoadError(e?.message || "Impossible de charger les icônes.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [catalog?.length]);

  useEffect(() => {
    setRenderLimit(INITIAL_RENDER_CAP);
  }, [query, open]);

  const filtered = useMemo(() => filterMaterialIcons(query, catalog), [query, catalog]);

  const visible = useMemo(() => filtered.slice(0, renderLimit), [filtered, renderLimit]);

  const hasMore = filtered.length > visible.length;

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (event) => {
      const root = rootRef.current;
      const panel = document.getElementById(`${listId}-panel`);
      if (root?.contains(event.target) || panel?.contains(event.target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open, listId]);

  useEffect(() => {
    const el = gridRef.current;
    if (!open || !el || !hasMore) return undefined;
    const onScroll = () => {
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 120) {
        setRenderLimit((n) => Math.min(n + INITIAL_RENDER_CAP, filtered.length));
      }
    };
    el.addEventListener("scroll", onScroll);
    return () => el.removeEventListener("scroll", onScroll);
  }, [open, hasMore, filtered.length]);

  const pick = (id) => {
    onChange?.(id);
    setOpen(false);
    setQuery("");
  };

  const totalCount = catalog?.length || 0;

  const panel = open && panelStyle ? (
    <div
      id={`${listId}-panel`}
      className="obs-icon-picker-panel"
      role="listbox"
      aria-label={label || "Choisir une icône"}
      style={{
        position: "fixed",
        left: panelStyle.left,
        top: panelStyle.top,
        width: panelStyle.width,
        maxHeight: panelStyle.height,
        zIndex: 10050,
      }}
    >
      <input
        type="search"
        className="obs-icon-picker-search"
        placeholder="Rechercher (français ou nom technique)…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus
        disabled={loading && !catalog?.length}
      />
      {loading && !catalog?.length ? (
        <p className="obs-icon-picker-count">Chargement du catalogue…</p>
      ) : null}
      {loadError && !catalog?.length ? <p className="obs-icon-picker-empty">{loadError}</p> : null}
      {catalog?.length ? (
        <>
          <p className="obs-icon-picker-count">
            {filtered.length.toLocaleString("fr-FR")} icône{filtered.length > 1 ? "s" : ""}
            {query ? ` pour « ${query} »` : ` sur ${totalCount.toLocaleString("fr-FR")}`}
            {hasMore ? " · faites défiler" : ""}
          </p>
          {filtered.length ? (
            <div className="obs-icon-picker-grid" ref={gridRef}>
              {visible.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={item.id === iconId}
                  aria-label={item.labelFr}
                  className={`obs-icon-picker-item${item.id === iconId ? " is-selected" : ""}`}
                  title={`${item.labelFr} (${item.id})`}
                  onClick={() => pick(item.id)}
                >
                  <span className="material-symbols-outlined" aria-hidden>
                    {item.id}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <p className="obs-icon-picker-empty">Aucune icône ne correspond à votre recherche.</p>
          )}
        </>
      ) : null}
    </div>
  ) : null;

  return (
    <div className={`obs-icon-picker${open ? " is-open" : ""} ${className}`.trim()} ref={rootRef}>
      {label ? (
        <label htmlFor={listId} className="obs-icon-picker-field-label">
          {label}
        </label>
      ) : null}
      <button
        type="button"
        id={listId}
        ref={triggerRef}
        className="obs-icon-picker-trigger"
        aria-expanded={open}
        aria-haspopup="listbox"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="obs-icon-picker-preview" aria-hidden>
          <span className="material-symbols-outlined">{iconId}</span>
        </span>
        <span className="obs-icon-picker-meta">
          <span className="obs-icon-picker-label-fr">{labelFr}</span>
          <span className="obs-icon-picker-id">{iconId}</span>
        </span>
        <span className="material-symbols-outlined obs-icon-picker-chevron" aria-hidden>
          {open ? "expand_less" : "expand_more"}
        </span>
      </button>

      {panel ? createPortal(panel, document.body) : null}
    </div>
  );
}
