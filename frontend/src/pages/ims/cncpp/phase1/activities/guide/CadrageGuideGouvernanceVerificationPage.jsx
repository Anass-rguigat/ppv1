import React, { useEffect, useState } from "react";
import { ArrowRight, ClipboardCheck, PencilLine } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canWriteCncppNoteSection, VCD_GOUVERNANCE_KEYS } from "../../../../../../ims/cncppFormNav";
import {
  createPhase1Submission,
  getPhase1Submission,
  getPolitiqueCadrageContext,
  updatePhase1Submission,
} from "../../../../../../ims/phase1Api";
import {
  BRIDGE_ACTIVITY,
  phase1SubmissionPayloadUnchanged,
  submissionIdFromCadrageContext,
} from "../validationProblematiquesBridge";
import CadrageGuideGouvernanceSummary from "./CadrageGuideGouvernanceSummary";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadGuidePolitiqueForDisplay } from "./cadrageGuidePolitiqueLoader";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";
import {
  buildGuideGouvernanceBody,
  extractMergedNoteFromValidationDetail,
  isGouvernanceNoteEmpty,
  parseValidationCadrageSubmissionId,
  pickGouvernanceNote,
} from "./cadrageGuideValidationHelpers";

async function resolveValidationCadrageId(draft) {
  const fromDraft = parseValidationCadrageSubmissionId(draft.existingValidationCadrageSubmissionId);
  if (!Number.isNaN(fromDraft)) return fromDraft;
  if (draft.politiquePubliqueId == null) return null;
  const ctx = await getPolitiqueCadrageContext(draft.politiquePubliqueId);
  const fromCtx = submissionIdFromCadrageContext(ctx, BRIDGE_ACTIVITY.VALIDATION_CADRAGE);
  if (fromCtx != null) {
    saveCadrageGuideDraft({ existingValidationCadrageSubmissionId: fromCtx });
  }
  return fromCtx;
}

export default function CadrageGuideGouvernanceVerificationPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [draft, setDraft] = useState(() => loadCadrageGuideDraft());
  const [politiqueRow, setPolitiqueRow] = useState(null);
  const [existingDetail, setExistingDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const canWriteForm = canWriteCncppNoteSection(user, existingDetail, VCD_GOUVERNANCE_KEYS);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.interdependancesVerified || d.politiquePubliqueId == null || !d.gouvernanceNote) {
      navigate(CADRAGE_GUIDE_ROUTES.gouvernance, { replace: true });
      return;
    }
    setDraft(d);

    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const sid = await resolveValidationCadrageId(d);
        if (cancelled) return;
        if (sid != null) {
          try {
            const detail = await getPhase1Submission(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, sid);
            if (!cancelled) setExistingDetail(detail);
          } catch {
            /* détail optionnel pour les droits UI */
          }
        }
        const { politique } = await loadGuidePolitiqueForDisplay(d);
        if (!cancelled) setPolitiqueRow(politique);
      } catch {
        if (!cancelled) toast.error("Impossible de charger la politique publique.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const gouvernanceNote = pickGouvernanceNote(draft.gouvernanceNote);

  const handleSuivantReadOnly = () => {
    saveCadrageGuideDraft({ gouvernanceVerified: true });
    navigate(CADRAGE_GUIDE_ROUTES.ppStep1);
  };

  const handleVerifier = async () => {
    if (isGouvernanceNoteEmpty(gouvernanceNote)) {
      toast.error(
        "La section mise en œuvre et gouvernance est vide : renseignez au moins un champ avant d'enregistrer."
      );
      return;
    }

    setSaving(true);
    try {
      const pid = draft.politiquePubliqueId;
      const sid = await resolveValidationCadrageId(draft);
      const hasSid = sid != null;

      let existingMergedNote = null;
      let detailForCompare = null;
      if (hasSid) {
        detailForCompare = await getPhase1Submission(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, sid);
        existingMergedNote = extractMergedNoteFromValidationDetail(detailForCompare);
        if (!existingMergedNote) {
          throw new Error(
            "La note de cadrage existante n'a pas pu être chargée. Réessayez ou revenez au champ d'application."
          );
        }
      }

      const apiBody = buildGuideGouvernanceBody(pid, gouvernanceNote, existingMergedNote);
      const createBody = {
        politiquePubliqueId: pid,
        noteCadrage: apiBody.noteCadrage,
        notesCadrage: apiBody.notesCadrage,
      };

      let wrote = false;
      let savedId = hasSid ? sid : null;
      if (hasSid) {
        if (phase1SubmissionPayloadUnchanged(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, detailForCompare, createBody)) {
          wrote = false;
        } else {
          const updated = await updatePhase1Submission(
            BRIDGE_ACTIVITY.VALIDATION_CADRAGE,
            sid,
            createBody
          );
          savedId = updated?.id ?? sid;
          wrote = true;
          if (updated) setExistingDetail(updated);
        }
      } else {
        const created = await createPhase1Submission(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, createBody);
        savedId = created?.id ?? null;
        wrote = true;
        if (created) setExistingDetail(created);
      }

      saveCadrageGuideDraft({
        gouvernanceVerified: true,
        ...(savedId != null && !Number.isNaN(Number(savedId))
          ? { existingValidationCadrageSubmissionId: Number(savedId) }
          : {}),
      });

      if (wrote) {
        toast.success(
          hasSid
            ? "Mise en œuvre et gouvernance enregistrée dans la note de cadrage."
            : "Validation du cadrage enregistrée (mise en œuvre et gouvernance)."
        );
      } else {
        toast.message("Aucune modification détectée — données déjà enregistrées.");
      }

      navigate(CADRAGE_GUIDE_ROUTES.ppStep1);
    } catch (e) {
      toast.error(e.message || "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <CadrageGuideShell
      activeStep="gouvernance-verify"
      title="Vérifier la mise en œuvre et gouvernance"
      subtitle="Contrôlez votre saisie avant l'enregistrement dans la validation du cadrage."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.gouvernance)}
      footer={
        <>
          {canWriteForm ? (
            <button
              type="button"
              className="cg-btn secondary"
              disabled={saving}
              onClick={() => navigate(CADRAGE_GUIDE_ROUTES.gouvernance)}
            >
              <PencilLine size={16} />
              Retour pour corriger
            </button>
          ) : null}
          {canWriteForm ? (
            <button
              type="button"
              className="cg-btn primary"
              disabled={saving || loading}
              onClick={() => void handleVerifier()}
            >
              <ClipboardCheck size={16} />
              {saving ? "Enregistrement…" : "Vérifier et enregistrer"}
            </button>
          ) : (
            <button
              type="button"
              className="cg-btn primary"
              disabled={loading}
              onClick={handleSuivantReadOnly}
            >
              Suivant
              <ArrowRight size={16} />
            </button>
          )}
        </>
      }
    >
      <p className="cg-hint">
        Seuls les champs de <strong>mise en œuvre et gouvernance</strong> seront fusionnés dans la note de validation du
        cadrage existante. Utilisez « Retour pour corriger » si une réponse doit être modifiée.
      </p>
      <div className="cg-verify-panel">
        {loading ? (
          <p style={{ margin: 0, color: "#64748b", fontSize: 14 }}>Chargement…</p>
        ) : (
          <CadrageGuideGouvernanceSummary gouvernanceNote={gouvernanceNote} politiqueRow={politiqueRow} />
        )}
      </div>
    </CadrageGuideShell>
  );
}
