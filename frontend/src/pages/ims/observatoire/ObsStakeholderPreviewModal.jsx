import { useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { Eye, X } from "lucide-react";
import {
  STAKEHOLDER_RING_META,
  adminStakeholderPreviewReady,
  adminStakeholderToPreview,
} from "../../../ims/observatoire/stakeholderPreview";
import StakeholderRadialChart from "./StakeholderRadialChart";
import "./obsIndicatorPreviewModal.css";
import "./obsStakeholderPreviewModal.css";

export function ObsStakeholderPreviewButton({ entries, onClick, disabled }) {
  const ready = useMemo(() => adminStakeholderPreviewReady(entries), [entries]);

  return (
    <button
      type="button"
      className={`obs-ind-preview-btn${ready ? " obs-ind-preview-btn--ready" : ""}`}
      onClick={onClick}
      disabled={disabled || !ready}
      title={
        ready
          ? "Ouvrir l'aperçu de la cartographie tel qu'affiché sur le portail"
          : "Ajoutez au moins un acteur avec un code"
      }
    >
      <Eye size={15} aria-hidden />
      Aperçu portail
    </button>
  );
}

export default function ObsStakeholderPreviewModal({
  open,
  onClose,
  policyTitle,
  entries,
}) {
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
    () => adminStakeholderToPreview({ policyTitle, entries }),
    [policyTitle, entries],
  );

  const actorCount = useMemo(() => {
    return (
      preview.primarie.length +
      preview.secondaire.length +
      preview.tertiaire.length +
      preview.outer.length
    );
  }, [preview]);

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
        className="obs-ind-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="obs-stake-modal-title"
      >
        <header className="obs-ind-modal__head">
          <div className="obs-ind-modal__head-text">
            <span className="obs-ind-modal__eyebrow">Aperçu portail public · Parties prenantes</span>
            <h2 id="obs-stake-modal-title" className="obs-ind-modal__title">
              {preview.policyTitle}
            </h2>
            <p className="obs-ind-modal__desc">
              Cartographie des acteurs — rendu identique à la page /outils/matrice
            </p>
          </div>
          <button type="button" className="obs-ind-modal__close" onClick={onClose} aria-label="Fermer l'aperçu">
            <X size={20} />
          </button>
        </header>

        <div className="obs-ind-modal__meta">
          <span className="obs-ind-modal__pill">{actorCount} acteur{actorCount !== 1 ? "s" : ""}</span>
          {Object.entries(STAKEHOLDER_RING_META).map(([level, meta]) => {
            const key = { 1: "primarie", 2: "secondaire", 3: "tertiaire", 4: "outer" }[level];
            const count = preview[key]?.length || 0;
            if (!count) return null;
            return (
              <span key={level} className="obs-ind-modal__pill">
                {meta.label} : {count}
              </span>
            );
          })}
        </div>

        <div className="obs-ind-modal__chart-wrap">
          <div className="obs-ind-modal__chart-card obs-stake-modal__chart-card">
            <div className="obs-ind-modal__chart-header">
              <div className="obs-ind-modal__chart-title">Cartographie des acteurs</div>
              <div className="obs-ind-modal__chart-sub">
                Survolez un segment pour voir le code et la description de l&apos;acteur
              </div>
            </div>
            <div className="obs-stake-modal__chart-body">
              {actorCount > 0 ? (
                <StakeholderRadialChart data={preview} />
              ) : (
                <div className="obs-ind-modal__chart-empty">
                  <Eye size={28} aria-hidden />
                  <p>Ajoutez au moins un acteur pour afficher l&apos;aperçu.</p>
                </div>
              )}
            </div>
          </div>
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
