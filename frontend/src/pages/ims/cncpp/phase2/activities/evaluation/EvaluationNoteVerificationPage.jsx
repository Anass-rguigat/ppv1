import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, ClipboardCheck, Download, PencilLine } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canWriteCncppForm } from "../../../../../../ims/cncppFormNav";
import {
  createPhase2EvaluationNote,
  getPhase2EvaluationNote,
  updatePhase2EvaluationNote,
} from "../../../../../../ims/phase2Api";
import { getPolitiquePublique } from "../../../../../../ims/phase1Api";
import { phase1DetailDisplayPayload } from "../../../phase1/activities/_shared/phase1DetailViewPrimitives";
import "../../../_shared/activity/cncppActivityPages.css";
import EvaluationNoteDetailView from "./EvaluationNoteDetailView";
import {
  buildEvaluationNoteCreateBody,
  buildVerificationDisplayPayload,
  clearStandaloneEvaluationNoteDraft,
  EVALUATION_NOTE_EMPTY_FORM_TOAST,
  EVALUATION_NOTE_FORM_PATH,
  isEvaluationNoteContenuEffectivelyEmpty,
  phase2EvaluationNotePayloadUnchanged,
  VERIFICATION_MODE_ELABORATION_GUIDE_EVALUATION,
} from "./evaluationElaborationBridge";
import { saveElaborationGuideDraft } from "../guide/elaboration/elaborationGuideDraft";
import { ELABORATION_GUIDE_ROUTES } from "../guide/elaboration/elaborationGuideConstants";

const pageCss = `
  .baf-verify-root {
    margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
    padding: 32px 40px 120px;
    background: #f8fafc;
    min-height: calc(100vh - 64px);
    font-family: 'Inter', system-ui, sans-serif;
    color: #0f172a;
  }
  .baf-verify-inner {
    max-width: 980px;
    margin: 0 auto;
    width: 100%;
  }
  .baf-verify-header {
    margin-bottom: 28px;
  }
  .baf-verify-badge {
    display: inline-block;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #15803d;
    background: #ecfdf5;
    border: 1px solid #bbf7d0;
    padding: 6px 12px;
    border-radius: 999px;
  }
  .baf-verify-title {
    margin: 14px 0 10px;
    font-size: 24px;
    font-weight: 800;
    color: #064e3b;
    line-height: 1.2;
  }
  .baf-verify-subtitle {
    margin: 0;
    font-size: 14px;
    color: #475569;
    line-height: 1.55;
    max-width: 800px;
  }
  .baf-verify-body--flat {
    background: transparent;
    border: none;
    box-shadow: none;
    padding: 0;
  }
  .baf-verify-hint {
    margin: 0 0 20px;
    padding: 12px 16px;
    border-radius: 12px;
    border: 1px solid #bbf7d0;
    background: #f0fdf4;
    font-size: 13px;
    font-weight: 600;
    color: #166534;
    line-height: 1.5;
  }
  .baf-verify-intro {
    margin: 0 0 16px;
    font-size: 14px;
    color: #475569;
  }
  .baf-verify-footer {
    position: fixed;
    bottom: 0;
    left: var(--gov-sidebar-w, 280px);
    right: 0;
    background: #fff;
    border-top: 1px solid #e2e8f0;
    padding: 16px 40px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.05);
    z-index: 1000;
    transition: left var(--gov-transition, 300ms);
  }
  :global(.gov-collapsed) .baf-verify-footer {
    left: var(--gov-sidebar-collapsed-w, 72px);
  }
  .baf-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 11px 20px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid transparent;
    font-family: inherit;
  }
  .baf-btn-primary {
    background: #00402f;
    color: #fff;
    border-color: #00402f;
  }
  .baf-btn-primary:hover {
    background: #064e3b;
  }
  .baf-btn-secondary {
    background: #fff;
    color: #0f172a;
    border-color: #cbd5e1;
  }
  .baf-btn-secondary:hover {
    background: #f8fafc;
  }
  .baf-btn:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
  .baf-modal-overlay {
    position: fixed;
    top: 0;
    left: var(--gov-sidebar-w, 280px);
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    padding: 24px;
    transition: left var(--gov-transition, 300ms);
  }
  :global(.gov-collapsed) .baf-modal-overlay {
    left: var(--gov-sidebar-collapsed-w, 72px);
  }
  .baf-modal-card {
    background: #fff;
    border-radius: 16px;
    padding: 28px 32px 32px;
    max-width: 440px;
    width: 100%;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
    border: 1px solid #e2e8f0;
    text-align: center;
  }
  .baf-modal-icon {
    width: 56px;
    height: 56px;
    margin: 0 auto 16px;
    border-radius: 50%;
    background: #ecfdf5;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .baf-modal-title {
    margin: 0 0 10px;
    font-size: 20px;
    font-weight: 800;
    color: #0f172a;
  }
  .baf-modal-text {
    margin: 0 0 24px;
    font-size: 14px;
    color: #475569;
    line-height: 1.55;
  }
  .baf-modal-actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
`;

export default function EvaluationNoteVerificationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const validationPayload = location.state?.validationPayload;
  const isElaborationGuide =
    location.state?.verificationMode === VERIFICATION_MODE_ELABORATION_GUIDE_EVALUATION;
  const returnAfterSave = isElaborationGuide
    ? ELABORATION_GUIDE_ROUTES.formalisationStep1
    : location.state?.returnAfterSave ?? "/ims/cncpp/phase2/evaluation-note/list";
  const guideBackForm =
    location.state?.elaborationGuideBackForm ?? "/ims/cncpp/phase2/elaboration-guide/evaluation-formulaire";
  const existingSubmissionId = location.state?.standaloneEvaluationNote?.existingSubmissionId;

  const [politiqueRow, setPolitiqueRow] = useState(null);
  const [politiqueLoading, setPolitiqueLoading] = useState(false);
  const [persisting, setPersisting] = useState(false);
  const [pdfPrompt, setPdfPrompt] = useState(null);
  const [existingDetail, setExistingDetail] = useState(null);
  const canWriteForm = canWriteCncppForm(user, existingDetail);

  useEffect(() => {
    const sidRaw = existingSubmissionId;
    const sidNum = sidRaw == null || sidRaw === "" ? NaN : Number(sidRaw);
    if (Number.isNaN(sidNum)) {
      setExistingDetail(null);
      return undefined;
    }
    let cancelled = false;
    getPhase2EvaluationNote(sidNum)
      .then((detail) => {
        if (!cancelled) setExistingDetail(detail);
      })
      .catch(() => {
        if (!cancelled) setExistingDetail(null);
      });
    return () => {
      cancelled = true;
    };
  }, [existingSubmissionId]);

  useEffect(() => {
    const rawPid = validationPayload?.politiquePubliqueId;
    if (rawPid == null || rawPid === "") {
      setPolitiqueRow(null);
      setPolitiqueLoading(false);
      return undefined;
    }
    const pid = Number(rawPid);
    if (Number.isNaN(pid)) {
      setPolitiqueRow(null);
      setPolitiqueLoading(false);
      return undefined;
    }
    let cancelled = false;
    setPolitiqueLoading(true);
    getPolitiquePublique(pid)
      .then((row) => {
        if (!cancelled) setPolitiqueRow(row);
      })
      .catch(() => {
        if (!cancelled) {
          setPolitiqueRow(null);
          toast.error("Impossible de charger la politique publique sélectionnée.");
        }
      })
      .finally(() => {
        if (!cancelled) setPolitiqueLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [validationPayload?.politiquePubliqueId]);

  const displayPayload = useMemo(
    () =>
      phase1DetailDisplayPayload({
        payload: buildVerificationDisplayPayload(validationPayload),
        politique: politiqueRow
          ? { id: politiqueRow.id, title: politiqueRow.title, policyMeta: politiqueRow.policyMeta }
          : null,
      }),
    [validationPayload, politiqueRow]
  );

  const handleBackToForm = () => {
    if (isElaborationGuide) {
      navigate(guideBackForm);
      return;
    }
    navigate(EVALUATION_NOTE_FORM_PATH, {
      state: {
        resumeVerification: true,
        resumePolitiquePubliqueId: validationPayload?.politiquePubliqueId,
      },
    });
  };

  const handleSuivantReadOnly = () => {
    if (isElaborationGuide) {
      saveElaborationGuideDraft({ evaluationVerified: true });
    }
    navigate(returnAfterSave);
  };

  const navigateAfterOptionalPdf = async (withPdf, prompt) => {
    if (!prompt) return;
    if (withPdf) {
      try {
        const { downloadPhase2EvaluationNotePdf } = await import("../../../../../../ims/phase2Pdf");
        await downloadPhase2EvaluationNotePdf(prompt.detail);
      } catch (e) {
        toast.error(e.message || "Téléchargement PDF impossible");
      }
    }
    if (prompt.isElaborationGuide) {
      saveElaborationGuideDraft({ evaluationVerified: true });
    }
    navigate(prompt.destination);
    setPdfPrompt(null);
  };

  const handleVerify = async () => {
    const body = buildEvaluationNoteCreateBody(
      validationPayload?.contenu,
      validationPayload?.politiquePubliqueId
    );
    if (isEvaluationNoteContenuEffectivelyEmpty(body.contenu)) {
      toast.error(EVALUATION_NOTE_EMPTY_FORM_TOAST);
      return;
    }

    setPersisting(true);
    try {
      const sidRaw = existingSubmissionId;
      const sidNum = sidRaw == null || sidRaw === "" ? NaN : Number(sidRaw);
      const hasSid = !Number.isNaN(sidNum);
      let wrote = false;
      let saved;

      if (hasSid) {
        const detail = await getPhase2EvaluationNote(sidNum);
        if (phase2EvaluationNotePayloadUnchanged(detail, body)) {
          saved = detail;
          toast.message("Aucune modification — la date de mise à jour n'a pas été modifiée.");
        } else {
          saved = await updatePhase2EvaluationNote(sidNum, body);
          wrote = true;
          toast.success("Note mise à jour");
        }
      } else {
        saved = await createPhase2EvaluationNote(body);
        wrote = true;
        toast.success("Note enregistrée");
      }

      if (validationPayload?.politiquePubliqueId != null) {
        clearStandaloneEvaluationNoteDraft(validationPayload.politiquePubliqueId);
      }

      if (isElaborationGuide) {
        saveElaborationGuideDraft({
          existingEvaluationNoteSubmissionId: saved?.id ?? existingSubmissionId ?? null,
        });
      }

      if (!saved) {
        navigate(returnAfterSave);
        return;
      }

      const destination = isElaborationGuide
        ? ELABORATION_GUIDE_ROUTES.formalisationStep1
        : returnAfterSave;

      setPdfPrompt({
        detail: saved,
        destination,
        isElaborationGuide,
        title: "Enregistrement confirmé",
        bodyText: isElaborationGuide
          ? "Souhaitez-vous télécharger le rapport PDF de cette fiche avant de poursuivre avec la formalisation ?"
          : "Souhaitez-vous télécharger le rapport PDF de cette note avant de retourner à la liste des activités ?",
      });
    } catch (e) {
      toast.error(e.message || "Enregistrement impossible");
    } finally {
      setPersisting(false);
    }
  };

  if (!validationPayload) {
    return (
      <div className="baf-verify-root">
        <style>{pageCss}</style>
        <div className="baf-verify-inner">
          <p className="baf-verify-intro">
            Aucune saisie à vérifier (session expirée ou accès direct sans données).
          </p>
          <button type="button" className="baf-btn baf-btn-primary" onClick={() => navigate(EVALUATION_NOTE_FORM_PATH)}>
            Ouvrir le formulaire
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="baf-verify-root">
      <style>{pageCss}</style>
      <div className="baf-verify-inner">
        <header className="baf-verify-header">
          <span className="baf-verify-badge">Vérification</span>
          <h1 className="baf-verify-title">Vérifier la note de politique publique</h1>
          <p className="baf-verify-subtitle">
            Contrôlez la saisie des sections du modèle standard (Phase 2 / Élaboration) avant l&apos;enregistrement
            définitif. Vous pouvez retourner au formulaire pour corriger ; aucune mise à jour si le contenu est
            identique à la dernière version enregistrée.
          </p>
        </header>

        <div className="baf-verify-body baf-verify-body--flat">
          {politiqueLoading ? (
            <p className="baf-verify-intro" style={{ marginBottom: 0 }}>
              Chargement des informations de la politique publique…
            </p>
          ) : null}
          <p className="baf-verify-hint">
            Vérifiez la politique publique liée, puis le résumé exécutif, l&apos;analyse de la situation, la proposition,
            le financement, les parties prenantes, le plan de mise en œuvre et le suivi-évaluation. Utilisez « Retour
            pour corriger » si une section doit être modifiée.
          </p>
          <div className="cg-verify-panel">
            {!politiqueLoading ? (
              <EvaluationNoteDetailView payload={displayPayload} />
            ) : null}
          </div>
        </div>
      </div>

      <footer className="baf-verify-footer">
        {canWriteForm ? (
          <button
            type="button"
            className="baf-btn baf-btn-secondary"
            onClick={handleBackToForm}
            disabled={persisting || pdfPrompt != null}
          >
            <PencilLine size={16} aria-hidden />
            Retour pour corriger
          </button>
        ) : (
          <span />
        )}
        {canWriteForm ? (
          <button
            type="button"
            className="baf-btn baf-btn-primary"
            onClick={handleVerify}
            disabled={persisting || politiqueLoading || pdfPrompt != null}
          >
            <ClipboardCheck size={16} aria-hidden />
            {persisting ? "Enregistrement…" : "Vérifier et enregistrer"}
          </button>
        ) : (
          <button
            type="button"
            className="baf-btn baf-btn-primary"
            onClick={handleSuivantReadOnly}
            disabled={politiqueLoading || pdfPrompt != null}
          >
            Suivant
            <ArrowRight size={16} aria-hidden />
          </button>
        )}
      </footer>

      {pdfPrompt ? (
        <div className="baf-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="eval-pdf-dialog-title">
          <div className="baf-modal-card">
            <div className="baf-modal-icon" aria-hidden>
              <Download size={32} color="#16a34a" strokeWidth={2} />
            </div>
            <h2 id="eval-pdf-dialog-title" className="baf-modal-title">
              {pdfPrompt.title}
            </h2>
            <p className="baf-modal-text">{pdfPrompt.bodyText}</p>
            <div className="baf-modal-actions">
              <button
                type="button"
                className="baf-btn baf-btn-primary"
                onClick={() => navigateAfterOptionalPdf(true, pdfPrompt)}
              >
                <Download size={16} aria-hidden />
                Télécharger le PDF et continuer
              </button>
              <button
                type="button"
                className="baf-btn baf-btn-secondary"
                onClick={() => navigateAfterOptionalPdf(false, pdfPrompt)}
              >
                Continuer sans PDF
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
