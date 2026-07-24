import React from "react";
import { ClipboardCheck, PencilLine } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canEditCncppSubmission } from "../../../../../../ims/access";

/** @param {object|null|undefined} detail */
export function resolvePolitiquePubliqueIdFromSubmission(detail) {
  if (!detail || typeof detail !== "object") return null;
  const raw =
    detail.payload?.politiquePubliqueId ??
    detail.politique?.id ??
    detail.politique_publique_id ??
    detail.politiquePubliqueId;
  if (raw === undefined || raw === null || raw === "") return null;
  const n = Number(raw);
  return Number.isNaN(n) ? null : n;
}

/**
 * Actions après enregistrement : validation du cadrage ou réouverture du formulaire (édition).
 * @param {{ detailId: string, activitySlug: string, detail: object, disabled?: boolean }} props
 */
export default function Phase1SubmissionWorkflowBar({ detailId, activitySlug, detail, disabled }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canEdit = canEditCncppSubmission(user, detail);
  const pid = resolvePolitiquePubliqueIdFromSubmission(detail);
  const base = `/ims/cncpp/phase1/${activitySlug}/${detailId}`;

  const goVerify = () => {
    navigate("/ims/cncpp/phase1/validation", {
      state: {
        validationEntryStep: 3,
        ...(pid != null ? { politiquePubliqueId: pid } : {}),
      },
    });
  };

  const goEditForm = () => {
    navigate(`${base}?edit=1`);
  };

  if (disabled) return null;

  return (
    <section className="p1-wf-bar" aria-label="Étapes suivantes">
      <style>{`
        .p1-wf-bar {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          align-items: center;
          justify-content: space-between;
          padding: 16px 18px;
          margin-bottom: 16px;
          background: linear-gradient(135deg, #f0fdf4 0%, #ffffff 55%);
          border: 1px solid #bbf7d0;
          border-radius: 14px;
          font-family: 'Inter', system-ui, sans-serif;
        }
        .p1-wf-bar > p {
          margin: 0;
          font-size: 13px;
          color: #166534;
          font-weight: 600;
          flex: 1;
          min-width: 200px;
          line-height: 1.45;
        }
        .p1-wf-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }
        .p1-wf-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid transparent;
          font-family: inherit;
        }
        .p1-wf-btn-verify {
          background: #00402f;
          color: #fff;
          border-color: #00402f;
        }
        .p1-wf-btn-verify:hover {
          background: #064e3b;
        }
        .p1-wf-btn-edit {
          background: #fff;
          color: #0f172a;
          border-color: #cbd5e1;
        }
        .p1-wf-btn-edit:hover {
          background: #f8fafc;
        }
      `}</style>
      <p>
        {canEdit
          ? "Poursuivez vers la validation du cadrage ou rouvrez le formulaire pour modifier votre saisie."
          : "Poursuivez vers la validation du cadrage."}
      </p>
      <div className="p1-wf-actions">
        <button type="button" className="p1-wf-btn p1-wf-btn-verify" onClick={goVerify}>
          <ClipboardCheck size={16} aria-hidden /> Vérifier (validation du cadrage)
        </button>
        {canEdit ? (
          <button type="button" className="p1-wf-btn p1-wf-btn-edit" onClick={goEditForm}>
            <PencilLine size={16} aria-hidden /> Retour au formulaire
          </button>
        ) : null}
      </div>
    </section>
  );
}
