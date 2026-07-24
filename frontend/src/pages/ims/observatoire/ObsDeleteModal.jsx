import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Trash2 } from "lucide-react";
import "./obsDeleteModal.css";

export default function ObsDeleteModal({
  open,
  mode = "confirm",
  title,
  message,
  policyList = [],
  confirmLabel = "Supprimer définitivement",
  busy = false,
  onConfirm,
  onCancel,
}) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) onCancel?.();
    };
    window.addEventListener("keydown", onKey);
    const t = window.setTimeout(() => panelRef.current?.focus?.(), 0);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(t);
    };
  }, [open, busy, onCancel]);

  if (!open) return null;

  const isBlocked = mode === "blocked";
  const policies = Array.isArray(policyList) ? policyList : [];

  return createPortal(
    <div
      className="obs-del-modal__backdrop"
      role="presentation"
      onClick={() => !busy && onCancel?.()}
    >
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="obs-del-modal-title"
        aria-describedby="obs-del-modal-desc"
        tabIndex={-1}
        className="obs-del-modal__panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="obs-del-modal__head">
          <div
            className={`obs-del-modal__icon ${
              isBlocked ? "obs-del-modal__icon--warn" : "obs-del-modal__icon--danger"
            }`}
            aria-hidden
          >
            {isBlocked ? <AlertTriangle size={22} /> : <Trash2 size={22} />}
          </div>
          <div className="obs-del-modal__title-wrap">
            <h3 id="obs-del-modal-title" className="obs-del-modal__title">
              {title}
            </h3>
            <p id="obs-del-modal-desc" className="obs-del-modal__lead">
              {message}
            </p>
          </div>
        </div>

        {isBlocked && policies.length > 0 ? (
          <div className="obs-del-modal__body">
            <ul className="obs-del-modal__policies">
              <li className="obs-del-modal__policies-title">Fiches politique publiques liées</li>
              {policies.map((p) => (
                <li key={p.id}>{p.title || p.slug || `Fiche #${p.id}`}</li>
              ))}
            </ul>
          </div>
        ) : null}

        {!isBlocked ? (
          <div className="obs-del-modal__body">
            <p className="obs-del-modal__note">Cette action est irréversible.</p>
          </div>
        ) : null}

        <div className="obs-del-modal__foot">
          <button
            type="button"
            className="obs-del-modal__btn obs-del-modal__btn--ghost"
            disabled={busy}
            onClick={() => onCancel?.()}
          >
            {isBlocked ? "Fermer" : "Annuler"}
          </button>
          {!isBlocked ? (
            <button
              type="button"
              className="obs-del-modal__btn obs-del-modal__btn--danger"
              disabled={busy}
              onClick={() => onConfirm?.()}
            >
              <Trash2 size={15} />
              {busy ? "Suppression…" : confirmLabel}
            </button>
          ) : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}
