import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { canWriteCncppForm, useCncppFormNav } from "../../../../../../../ims/cncppFormNav";
import { getPolitiqueCadrageContext } from "../../../../../../../ims/phase1Api";
import { getPhase2EvaluationNote } from "../../../../../../../ims/phase2Api";
import EvaluationNoteForm from "../../evaluation/EvaluationNoteForm";
import {
  EVALUATION_NOTE_EMPTY_FORM_TOAST,
  EVALUATION_NOTE_VERIFICATION_PATH,
  isEvaluationNoteContenuEffectivelyEmpty,
  readStandaloneEvaluationNoteDraft,
  VERIFICATION_MODE_ELABORATION_GUIDE_EVALUATION,
  writeStandaloneEvaluationNoteDraft,
} from "../../evaluation/evaluationElaborationBridge";
import { EVALUATION_STEP1_STYLES } from "../../evaluation/evaluationStep1Styles";
import { EVALUATION_STEP4_STYLES } from "../../evaluation/evaluationStep4Styles";
import { EVALUATION_STEP4_PART_NOTE_TITLE, EVALUATION_STEP4_TITLE } from "../../evaluation/evaluationStep4Data";
import ElaborationGuideShell from "./ElaborationGuideShell";
import { ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";
import { loadElaborationGuideDraft } from "./elaborationGuideDraft";

export default function ElaborationGuideEvaluationFormPage() {
  const navigate = useNavigate();
  const { user } = useCncppFormNav();
  const formRef = useRef(null);
  const existingSubmissionIdRef = useRef(null);
  const [contenuSeed, setContenuSeed] = useState(null);
  const [contenuKey, setContenuKey] = useState("new");
  const [saving, setSaving] = useState(false);
  const [existingDetail, setExistingDetail] = useState(null);
  const canWriteForm = canWriteCncppForm(user, existingDetail);
  const draft = loadElaborationGuideDraft();
  const politiqueId = draft.politiquePubliqueId;

  useEffect(() => {
    if (!draft.politiqueVerified) {
      navigate(ELABORATION_GUIDE_ROUTES.politiqueVerification, { replace: true });
      return;
    }
    if (politiqueId == null) {
      navigate(ELABORATION_GUIDE_ROUTES.politique, { replace: true });
      return;
    }

    if (draft.existingEvaluationNoteSubmissionId != null) {
      existingSubmissionIdRef.current = draft.existingEvaluationNoteSubmissionId;
      getPhase2EvaluationNote(draft.existingEvaluationNoteSubmissionId)
        .then(setExistingDetail)
        .catch(() => setExistingDetail(null));
    }

    const sessionDraft = readStandaloneEvaluationNoteDraft(politiqueId);
    if (sessionDraft?.contenu) {
      setContenuSeed(sessionDraft.contenu);
      setContenuKey(`session-${politiqueId}`);
      if (sessionDraft.existingSubmissionId != null) {
        existingSubmissionIdRef.current = sessionDraft.existingSubmissionId;
        getPhase2EvaluationNote(sessionDraft.existingSubmissionId)
          .then(setExistingDetail)
          .catch(() => setExistingDetail(null));
      }
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const ctx = await getPolitiqueCadrageContext(politiqueId);
        if (cancelled) return;
        const sub = ctx?.submissions?.evaluationNote;
        if (sub?.id != null) {
          existingSubmissionIdRef.current = sub.id;
          getPhase2EvaluationNote(sub.id)
            .then((d) => {
              if (!cancelled) setExistingDetail(d);
            })
            .catch(() => {
              if (!cancelled) setExistingDetail(null);
            });
          const c = sub.payload?.contenu;
          if (c && typeof c === "object") {
            setContenuSeed(c);
            setContenuKey(`ctx-${politiqueId}`);
          }
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [navigate, draft.politiqueVerified, politiqueId, draft.existingEvaluationNoteSubmissionId]);

  const goToVerification = (contenu) => {
    writeStandaloneEvaluationNoteDraft(politiqueId, {
      contenu,
      existingSubmissionId: existingSubmissionIdRef.current,
    });
    navigate(EVALUATION_NOTE_VERIFICATION_PATH, {
      state: {
        validationPayload: { contenu, politiquePubliqueId: politiqueId },
        verificationMode: VERIFICATION_MODE_ELABORATION_GUIDE_EVALUATION,
        standaloneEvaluationNote: { existingSubmissionId: existingSubmissionIdRef.current },
        elaborationGuideBackForm: ELABORATION_GUIDE_ROUTES.evaluationForm,
      },
    });
  };

  const handleVerify = async () => {
    if (!canWriteForm) {
      const fromForm = formRef.current?.getPayload?.()?.contenu;
      const contenu = fromForm && !isEvaluationNoteContenuEffectivelyEmpty(fromForm) ? fromForm : contenuSeed;
      if (!contenu || isEvaluationNoteContenuEffectivelyEmpty(contenu)) {
        toast.error(EVALUATION_NOTE_EMPTY_FORM_TOAST);
        return;
      }
      goToVerification(contenu);
      return;
    }

    const payload = formRef.current?.getPayload?.();
    if (!payload?.contenu) {
      toast.error("Formulaire indisponible");
      return;
    }
    if (isEvaluationNoteContenuEffectivelyEmpty(payload.contenu)) {
      toast.error(EVALUATION_NOTE_EMPTY_FORM_TOAST);
      return;
    }

    setSaving(true);
    try {
      goToVerification(payload.contenu);
    } finally {
      setSaving(false);
    }
  };

  return (
    <ElaborationGuideShell
      activeStep="evaluation-4"
      title="Note de politique publique"
      subtitle="Renseignez la note d'évaluation ex ante pour la politique sélectionnée."
      contentWidth="full"
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.evaluationStep3)}
          >
            <ArrowLeft size={16} />
            Précédent
          </button>
          <button type="button" className="cg-btn primary" disabled={saving} onClick={() => void handleVerify()}>
            {canWriteForm ? "Vérifier la saisie" : "Suivant"}
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{EVALUATION_STEP4_STYLES}</style>
      <p className="cg-hint">
        La politique publique a été confirmée à l&apos;étape précédente. Complétez la note ci-dessous.
      </p>
      <section>
        <h2 style={{ fontSize: 18, color: "#00402f", margin: "0 0 16px" }}>{EVALUATION_STEP4_TITLE}</h2>
        <h3 style={{ fontSize: 15, color: "#334155", margin: "0 0 12px" }}>{EVALUATION_STEP4_PART_NOTE_TITLE}</h3>
        <EvaluationNoteForm
          key={contenuKey}
          ref={formRef}
          initialContenu={contenuSeed}
          initialDataKey={contenuKey}
          readOnly={!canWriteForm}
        />
      </section>
    </ElaborationGuideShell>
  );
}
