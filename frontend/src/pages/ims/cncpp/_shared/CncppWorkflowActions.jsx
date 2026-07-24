import { useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";

/**
 * Actions validateur (accepter / rejeter + motif) et publication admin (INT/PP/RSK).
 */
export default function CncppWorkflowActions({
  canDecide,
  canPublish,
  status,
  saving = false,
  onDecide,
  onPublish,
}) {
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectDraft, setRejectDraft] = useState("");

  if (!canDecide && !canPublish) return null;

  const decide = async (nextStatus) => {
    if (nextStatus === "rejected" && !rejectDraft.trim()) return;
    await onDecide(nextStatus, nextStatus === "rejected" ? rejectDraft.trim() : undefined);
    setShowRejectForm(false);
    setRejectDraft("");
  };

  return (
    <>
      {canDecide ? (
        <>
          <button
            type="button"
            className="ind-btn ind-btn-ok"
            disabled={saving || showRejectForm}
            onClick={() => decide("validated")}
          >
            <CheckCircle2 size={16} strokeWidth={2.2} /> Accepter
          </button>
          <button
            type="button"
            className="ind-btn ind-btn-no"
            disabled={saving}
            onClick={() => setShowRejectForm((v) => !v)}
          >
            <XCircle size={16} strokeWidth={2.2} /> Rejeter
          </button>
        </>
      ) : null}

      {canPublish ? (
        <label
          className="ind-btn ind-btn-ghost"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            cursor: saving ? "not-allowed" : "pointer",
            userSelect: "none",
          }}
          title="Afficher ou retirer cet outil sur la plateforme publique. Une saisie publiée n'est plus modifiable : décochez pour dépublier avant toute correction."
        >
          <input
            type="checkbox"
            checked={status === "published"}
            disabled={saving}
            onChange={(e) => onPublish(e.target.checked)}
          />
          Publier sur les outils publics
        </label>
      ) : null}

      {canDecide && showRejectForm ? (
        <div
          style={{
            display: "grid",
            gap: 8,
            width: "min(420px, 100%)",
            flex: "1 1 100%",
            padding: 12,
            borderRadius: 10,
            border: "1px solid #fecaca",
            background: "#fff1f2",
          }}
        >
          <label htmlFor="cncpp-reject-reason" style={{ fontSize: 13, fontWeight: 600, color: "#991b1b" }}>
            Motif du rejet
          </label>
          <textarea
            id="cncpp-reject-reason"
            rows={3}
            value={rejectDraft}
            onChange={(e) => setRejectDraft(e.target.value)}
            placeholder="Expliquez les corrections attendues…"
            style={{
              width: "100%",
              padding: "8px 10px",
              border: "1px solid #fca5a5",
              borderRadius: 8,
              font: "inherit",
              resize: "vertical",
            }}
          />
          <button
            type="button"
            className="ind-btn ind-btn-no"
            disabled={saving || !rejectDraft.trim()}
            onClick={() => decide("rejected")}
          >
            Continuer — confirmer le rejet
          </button>
        </div>
      ) : null}
    </>
  );
}

export function CncppRejectionBanner({ reason, canEdit }) {
  if (!reason) return null;
  return (
    <div
      role="status"
      style={{
        display: "grid",
        gap: 8,
        padding: "14px 16px",
        marginBottom: 12,
        borderRadius: 12,
        border: "1px solid #fecaca",
        background: "#fff1f2",
        color: "#991b1b",
      }}
    >
      <p style={{ margin: 0, fontWeight: 700 }}>Votre saisie a été rejetée</p>
      <p style={{ margin: 0, fontSize: 14 }}>
        <strong>Motif du rejet :</strong> {reason}
      </p>
      {canEdit ? (
        <p style={{ margin: 0, fontSize: 13, opacity: 0.9 }}>
          Cliquez sur <strong>Modifier</strong>, corrigez le contenu, puis enregistrez pour renvoyer
          au validateur.
        </p>
      ) : null}
    </div>
  );
}
