import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Eye, X } from "lucide-react";
import {
  adminRiskPreviewReady,
  adminRiskToPreview,
} from "../../../ims/observatoire/riskPreview";
import RiskMatrixPreviewChart from "./RiskMatrixPreviewChart";
import "./obsIndicatorPreviewModal.css";
import "./obsRiskPreviewModal.css";

export function ObsRiskPreviewButton({ entries, onClick, disabled }) {
  const ready = useMemo(() => adminRiskPreviewReady(entries), [entries]);

  return (
    <button
      type="button"
      className={`obs-ind-preview-btn${ready ? " obs-ind-preview-btn--ready" : ""}`}
      onClick={onClick}
      disabled={disabled || !ready}
      title={
        ready
          ? "Ouvrir l'aperçu de la matrice tel qu'affiché sur le portail"
          : "Sélectionnez au moins un risque dans la liste"
      }
    >
      <Eye size={15} aria-hidden />
      Aperçu portail
    </button>
  );
}

export default function ObsRiskPreviewModal({ open, onClose, policyTitle, entries }) {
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

  const preview = useMemo(
    () => adminRiskToPreview({ policyTitle, entries }),
    [policyTitle, entries],
  );

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="obs-ind-modal-overlay"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div
        className="obs-ind-modal obs-risk-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="obs-risk-modal-title"
      >
        <header className="obs-ind-modal__head">
          <div className="obs-ind-modal__head-text">
            <span className="obs-ind-modal__eyebrow">Aperçu portail public · Matrice des risques</span>
            <h2 id="obs-risk-modal-title" className="obs-ind-modal__title">
              {preview.policyTitle}
            </h2>
            <p className="obs-ind-modal__desc">
              Matrice d&apos;évaluation des risques — rendu identique au portail public
            </p>
          </div>
          <button type="button" className="obs-ind-modal__close" onClick={onClose} aria-label="Fermer l'aperçu">
            <X size={20} />
          </button>
        </header>

        <div className="obs-risk-modal__chart-body">
          {preview.risks.length > 0 ? (
            <RiskMatrixPreviewChart data={preview} />
          ) : (
            <div className="obs-ind-modal__chart-empty">
              <Eye size={28} aria-hidden />
              <p>Sélectionnez au moins un risque pour afficher l&apos;aperçu.</p>
            </div>
          )}
        </div>

        <footer className="obs-ind-modal__foot">
          <p className="obs-ind-modal__hint">
            Les modifications non enregistrées sont reflétées dans cet aperçu.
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
