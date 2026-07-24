import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Eye, X } from "lucide-react";
import FlexibleChart from "../../../components/indicateurs/FlexibleChart";
import {
  adminIndicatorPreviewReady,
  adminIndicatorToPreview,
} from "../../../ims/observatoire/indicatorPreview";
import { CHART_TYPES } from "../../../ims/observatoire/chartCatalog";
import "./obsIndicatorPreviewModal.css";

function ensureChartJs(setReady) {
  if (typeof window === "undefined") return undefined;
  if (window.Chart) {
    setReady(true);
    return undefined;
  }
  const existingScript = document.querySelector('script[data-chartjs="true"]');
  if (existingScript) {
    const onLoad = () => setReady(true);
    existingScript.addEventListener("load", onLoad);
    return () => existingScript.removeEventListener("load", onLoad);
  }
  const script = document.createElement("script");
  script.src = "https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js";
  script.dataset.chartjs = "true";
  script.onload = () => setReady(true);
  document.head.appendChild(script);
  return undefined;
}

export function ObsIndicatorPreviewButton({ indicator, onClick, disabled }) {
  const ready = useMemo(() => adminIndicatorPreviewReady(indicator), [indicator]);

  return (
    <button
      type="button"
      className={`obs-ind-preview-btn${ready ? " obs-ind-preview-btn--ready" : ""}`}
      onClick={onClick}
      disabled={disabled || !ready}
      title={
        ready
          ? "Ouvrir l'aperçu plein écran tel qu'affiché sur le portail"
          : "Ajoutez au moins un point avec libellé ou valeur"
      }
    >
      <Eye size={15} aria-hidden />
      Aperçu portail
    </button>
  );
}

export default function ObsIndicatorPreviewModal({ indicator, open, onClose, index = 0 }) {
  const [chartReady, setChartReady] = useState(() =>
    typeof window !== "undefined" ? Boolean(window.Chart) : false,
  );

  useEffect(() => ensureChartJs(setChartReady), []);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const preview = useMemo(() => adminIndicatorToPreview(indicator), [indicator]);
  const ready = useMemo(() => adminIndicatorPreviewReady(indicator), [indicator]);
  const chartLabel =
    CHART_TYPES.find((t) => t.id === (indicator?.chart_type || "line"))?.label || "Graphique";

  if (!open || typeof document === "undefined") return null;

  const pointCount = (indicator?.points || []).filter(
    (p) => String(p.label || "").trim() || Number(p.value_numeric),
  ).length;

  return createPortal(
    <div
      className="obs-ind-modal-overlay"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className="obs-ind-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="obs-ind-modal-title"
        aria-describedby="obs-ind-modal-desc"
      >
        <header className="obs-ind-modal__head">
          <div className="obs-ind-modal__head-text">
            <span className="obs-ind-modal__eyebrow">
              Aperçu portail public · Indicateur {index + 1}
            </span>
            <h2 id="obs-ind-modal-title" className="obs-ind-modal__title">
              {preview?.title || "Indicateur sans titre"}
            </h2>
            <p id="obs-ind-modal-desc" className="obs-ind-modal__desc">
              {preview?.description || "Aucune description — le sous-titre n'apparaîtra pas sur le portail."}
            </p>
          </div>
          <button
            type="button"
            className="obs-ind-modal__close"
            onClick={onClose}
            aria-label="Fermer l'aperçu"
          >
            <X size={20} />
          </button>
        </header>

        <div className="obs-ind-modal__meta">
          <span className="obs-ind-modal__pill">{chartLabel}</span>
          <span className="obs-ind-modal__pill">{pointCount} point{pointCount !== 1 ? "s" : ""}</span>
          {preview?.xAxisLabel ? (
            <span className="obs-ind-modal__pill">Axe X : {preview.xAxisLabel}</span>
          ) : null}
          {preview?.yAxisLabel ? (
            <span className="obs-ind-modal__pill">Axe Y : {preview.yAxisLabel}</span>
          ) : null}
        </div>

        <div className="obs-ind-modal__chart-wrap">
          <div className="obs-ind-modal__chart-card">
            <div className="obs-ind-modal__chart-header">
              <div className="obs-ind-modal__chart-title">{preview?.title || "Indicateur national"}</div>
              {preview?.description ? (
                <div className="obs-ind-modal__chart-sub">{preview.description}</div>
              ) : null}
            </div>
            <div className="obs-ind-modal__chart-body">
              {ready && chartReady ? (
                <FlexibleChart indicator={preview} chartReady={chartReady} height="100%" />
              ) : (
                <div className="obs-ind-modal__chart-empty">
                  <Eye size={28} aria-hidden />
                  <p>Chargement du graphique…</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <footer className="obs-ind-modal__foot">
          <p className="obs-ind-modal__hint">
            Rendu identique à la carte affichée sur la page publique de la politique.
          </p>
          <button type="button" className="ind-btn ind-btn-ok" onClick={onClose}>
            Fermer
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
