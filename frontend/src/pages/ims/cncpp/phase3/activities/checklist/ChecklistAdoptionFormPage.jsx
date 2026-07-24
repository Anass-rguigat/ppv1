import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ClipboardList } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import AdoptionGuideShell from "../guide/adoption/AdoptionGuideShell";
import { ADOPTION_GUIDE_ROUTES } from "../guide/adoption/adoptionGuideConstants";
import { loadAdoptionGuideDraft, saveAdoptionGuideDraft } from "../guide/adoption/adoptionGuideDraft";
import { toast } from "sonner";
import PolitiquePubliqueBlock from "../../../phase1/activities/PolitiquePubliqueBlock";
import { canWriteCncppForm, useCncppFormNav } from "../../../../../../ims/cncppFormNav";
import { getPolitiqueCadrageContext, getPolitiquePublique } from "../../../../../../ims/phase1Api";
import { getPhase3ChecklistAdoption } from "../../../../../../ims/phase3Api";
import {
  contenuFromQuestionState,
  CHECKLIST_ADOPTION_VERIFICATION_PATH,
  CHECKLIST_INCOMPLETE_TOAST,
  VERIFICATION_MODE_ADOPTION_GUIDE_CHECKLIST,
  CHECKLIST_POLITIQUE_REQUIRED_TOAST,
  firstIncompleteWizardStep,
  isChecklistAdoptionContenuComplete,
  isChecklistAdoptionContenuEffectivelyEmpty,
  isValidChecklistReponse,
  politiqueSnapshotFromApiRow,
  pickBestChecklistContenu,
  readChecklistAdoptionDraft,
  reponsesFromContenu,
  resolveChecklistAdoptionWizardStep,
  writeChecklistAdoptionDraft,
} from "./checklistAdoptionBridge";
import { normalizePhase1PolitiqueId } from "../../../phase1/activities/validationProblematiquesBridge";
import { EVALUATION_STEP1_STYLES } from "../../../phase2/activities/evaluation/evaluationStep1Styles";
import { EVALUATION_STEP4_STYLES } from "../../../phase2/activities/evaluation/evaluationStep4Styles";
import { CHECKLIST_FORM_STYLES } from "./checklistFormStyles";
import {
  emptyChecklistAdoptionReponses,
  CHECKLIST_ADOPTION_ALL_QUESTIONS,
  CHECKLIST_STEP4_PART_POLITIQUE,
  CHECKLIST_STEP4_SUBTITLE,
  CHECKLIST_STEP4_TITLE,
  CHECKLIST_ADOPTION_WIZARD_STEP_COUNT,
} from "./checklistStep4Data";

export default function ChecklistAdoptionFormPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useCncppFormNav();
  const adoptionGuide =
    Boolean(location.state?.adoptionGuide) ||
    location.pathname.includes("/adoption-guide/checklist-formulaire");
  const guideDraft = adoptionGuide ? loadAdoptionGuideDraft() : null;
  const politiqueRef = useRef(null);
  const politiqueSnapshotRef = useRef(null);
  const existingSubmissionIdRef = useRef(null);
  const loadedSubmissionRef = useRef(null);
  const [existingDetail, setExistingDetail] = useState(null);
  const canWriteForm = canWriteCncppForm(user, existingDetail);

  const resumePid = location.state?.resumePolitiquePubliqueId;
  const resumeStep = location.state?.resumeWizardStep;
  const resumeSubmissionId = location.state?.resumeSubmissionId;

  const [wizardStep, setWizardStep] = useState(() => {
    if (typeof resumeStep === "number" && resumeStep >= 0 && resumeStep < CHECKLIST_ADOPTION_WIZARD_STEP_COUNT) {
      return resumeStep;
    }
    if (adoptionGuide && guideDraft?.politiquePubliqueId != null) {
      return 1;
    }
    return 0;
  });
  const [reponses, setReponses] = useState(emptyChecklistAdoptionReponses);
  const reponsesRef = useRef(reponses);
  reponsesRef.current = reponses;
  const [politiquePubliqueId, setPolitiquePubliqueId] = useState(() =>
    normalizePhase1PolitiqueId(resumePid ?? (adoptionGuide ? guideDraft?.politiquePubliqueId : null))
  );
  const [loadingInitial, setLoadingInitial] = useState(Boolean(resumeSubmissionId));

  const resolvePolitiqueId = useCallback(() => {
    const fromState = normalizePhase1PolitiqueId(politiquePubliqueId);
    if (fromState != null) return fromState;
    return normalizePhase1PolitiqueId(politiqueRef.current?.getPolitiquePubliqueId?.());
  }, [politiquePubliqueId]);

  const mergeReponses = useCallback((contenu) => {
    if (!contenu || typeof contenu !== "object") return;
    setReponses(reponsesFromContenu(contenu));
  }, []);

  /** Charge brouillon + dernière checklist enregistrée pour la politique (comme formalisation). */
  const hydratePolitiqueAnswers = useCallback(
    async (politiqueId, { skipIfLocalAnswers = false } = {}) => {
      const pid = normalizePhase1PolitiqueId(politiqueId);
      if (pid == null) return null;

      if (skipIfLocalAnswers) {
        const localHasAnswers = !isChecklistAdoptionContenuEffectivelyEmpty(
          contenuFromQuestionState(reponsesRef.current)
        );
        if (localHasAnswers) return null;
      }

      try {
        const row = await getPolitiquePublique(pid);
        politiqueSnapshotRef.current = politiqueSnapshotFromApiRow(row);

        const ctx = await getPolitiqueCadrageContext(pid);
        const sub = ctx?.submissions?.checklistAdoption;
        if (sub?.id != null) {
          existingSubmissionIdRef.current = sub.id;
          getPhase3ChecklistAdoption(sub.id)
            .then(setExistingDetail)
            .catch(() => setExistingDetail(null));
        } else {
          existingSubmissionIdRef.current = null;
          setExistingDetail(null);
        }

        const draft = readChecklistAdoptionDraft(pid);
        if (draft?.existingSubmissionId != null) {
          existingSubmissionIdRef.current = draft.existingSubmissionId;
          getPhase3ChecklistAdoption(draft.existingSubmissionId)
            .then(setExistingDetail)
            .catch(() => setExistingDetail(null));
        }

        const apiContenu = sub?.payload?.contenu;
        const best = pickBestChecklistContenu(draft?.contenu, apiContenu);
        if (!best) return null;

        mergeReponses(best);
        const step = resolveChecklistAdoptionWizardStep(
          best,
          typeof draft?.wizardStep === "number" ? draft.wizardStep : 1
        );
        setWizardStep(step);
        writeChecklistAdoptionDraft(pid, {
          contenu: best,
          existingSubmissionId: existingSubmissionIdRef.current,
          wizardStep: step,
        });
        return best;
      } catch {
        return null;
      }
    },
    [mergeReponses]
  );

  const persistDraft = useCallback(
    (step) => {
      const pid = resolvePolitiqueId();
      if (pid == null) return;
      writeChecklistAdoptionDraft(pid, {
        contenu: contenuFromQuestionState(reponses),
        existingSubmissionId: existingSubmissionIdRef.current,
        wizardStep: step,
      });
    },
    [reponses, resolvePolitiqueId]
  );

  useEffect(() => {
    if (!resumeSubmissionId) {
      setLoadingInitial(false);
      return undefined;
    }
    if (loadedSubmissionRef.current === resumeSubmissionId) {
      setLoadingInitial(false);
      return undefined;
    }

    let cancelled = false;
    (async () => {
      try {
        const detail = await getPhase3ChecklistAdoption(resumeSubmissionId);
        if (cancelled) return;
        loadedSubmissionRef.current = resumeSubmissionId;
        existingSubmissionIdRef.current = detail.id;
        setExistingDetail(detail);
        const pid = normalizePhase1PolitiqueId(
          detail.politique_publique_id ?? detail.politiquePubliqueId
        );
        if (pid != null) setPolitiquePubliqueId(pid);
        const apiContenu = detail.payload?.contenu;
        if (apiContenu && typeof apiContenu === "object") {
          mergeReponses(apiContenu);
          const step = resolveChecklistAdoptionWizardStep(
            apiContenu,
            typeof resumeStep === "number" ? resumeStep : undefined
          );
          setWizardStep(step);
          if (pid != null) {
            writeChecklistAdoptionDraft(pid, {
              contenu: contenuFromQuestionState(reponsesFromContenu(apiContenu)),
              existingSubmissionId: detail.id,
              wizardStep: step,
            });
          }
        } else if (typeof resumeStep === "number" && resumeStep >= 0) {
          setWizardStep(Math.min(resumeStep, CHECKLIST_ADOPTION_WIZARD_STEP_COUNT - 1));
        }
      } catch (e) {
        if (!cancelled) toast.error(e.message || "Impossible de charger la checklist");
      } finally {
        if (!cancelled) setLoadingInitial(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [resumeSubmissionId, resumeStep, mergeReponses]);

  useEffect(() => {
    if (resumeSubmissionId) return;
    const pid = normalizePhase1PolitiqueId(resumePid);
    if (pid == null) return;
    const draft = readChecklistAdoptionDraft(pid);
    if (draft?.contenu && !isChecklistAdoptionContenuEffectivelyEmpty(draft.contenu)) {
      mergeReponses(draft.contenu);
      setWizardStep(
        resolveChecklistAdoptionWizardStep(
          draft.contenu,
          typeof resumeStep === "number" ? resumeStep : draft.wizardStep
        )
      );
    } else if (typeof resumeStep === "number" && resumeStep >= 0) {
      setWizardStep(Math.min(resumeStep, CHECKLIST_ADOPTION_WIZARD_STEP_COUNT - 1));
    }
    if (draft?.existingSubmissionId != null) {
      existingSubmissionIdRef.current = draft.existingSubmissionId;
      getPhase3ChecklistAdoption(draft.existingSubmissionId)
        .then(setExistingDetail)
        .catch(() => setExistingDetail(null));
    }
  }, [resumePid, resumeStep, resumeSubmissionId, location.key, mergeReponses]);

  const onPolitiqueIdChange = useCallback(
    (id) => {
      const pid = normalizePhase1PolitiqueId(id);
      setPolitiquePubliqueId(pid);
      if (pid == null) {
        politiqueSnapshotRef.current = null;
        existingSubmissionIdRef.current = null;
        setExistingDetail(null);
        setReponses(emptyChecklistAdoptionReponses());
        return;
      }
      hydratePolitiqueAnswers(pid, { skipIfLocalAnswers: true });
    },
    [hydratePolitiqueAnswers]
  );

  useEffect(() => {
    if (resumeSubmissionId) return;
    const pid = normalizePhase1PolitiqueId(politiquePubliqueId ?? resumePid);
    if (pid == null) return;
    hydratePolitiqueAnswers(pid, { skipIfLocalAnswers: true });
  }, [resumeSubmissionId, resumePid, politiquePubliqueId, hydratePolitiqueAnswers]);

  useEffect(() => {
    if (wizardStep < 1) return;
    const pid = resolvePolitiqueId();
    if (pid == null) return;
    const t = window.setTimeout(() => persistDraft(wizardStep), 300);
    return () => window.clearTimeout(t);
  }, [reponses, wizardStep, resolvePolitiqueId, persistDraft]);

  const progressPct = `${((wizardStep + 1) / CHECKLIST_ADOPTION_WIZARD_STEP_COUNT) * 100}%`;
  const isPolitiqueStep = wizardStep === 0 && !adoptionGuide;
  const questionIndex = wizardStep - 1;
  const currentQuestion =
    questionIndex >= 0 && questionIndex < CHECKLIST_ADOPTION_ALL_QUESTIONS.length
      ? CHECKLIST_ADOPTION_ALL_QUESTIONS[questionIndex]
      : null;
  const isLastStep = wizardStep === CHECKLIST_ADOPTION_WIZARD_STEP_COUNT - 1;

  const setReponse = (qid, value) => {
    setReponses((prev) => ({
      ...prev,
      [qid]: { ...prev[qid], reponse: value },
    }));
  };

  const setCommentaires = (qid, value) => {
    setReponses((prev) => ({
      ...prev,
      [qid]: { ...prev[qid], commentaires: value },
    }));
  };

  useEffect(() => {
    if (!adoptionGuide) return;
    if (!guideDraft?.politiqueVerified) {
      navigate(ADOPTION_GUIDE_ROUTES.politiqueVerification, { replace: true });
    }
  }, [adoptionGuide, guideDraft?.politiqueVerified, navigate]);

  const handleBack = () => {
    if (wizardStep > 0) {
      if (adoptionGuide && wizardStep === 1) {
        navigate(ADOPTION_GUIDE_ROUTES.checklistStep3);
        return;
      }
      const prev = wizardStep - 1;
      setWizardStep(prev);
      persistDraft(prev);
      return;
    }
    if (adoptionGuide) {
      navigate(ADOPTION_GUIDE_ROUTES.checklistStep3);
      return;
    }
    navigate("/ims/cncpp/phase3/checklist");
  };

  const handleNext = async () => {
    if (isPolitiqueStep) {
      try {
        await politiqueRef.current?.ensurePolitiqueLinked?.();
      } catch (e) {
        if (e?.message !== "policy") toast.error(e.message || "Politique publique requise");
        return;
      }
      const pidAfterLink = resolvePolitiqueId();
      if (pidAfterLink == null) {
        toast.error(CHECKLIST_POLITIQUE_REQUIRED_TOAST);
        return;
      }
      setPolitiquePubliqueId(pidAfterLink);
      await hydratePolitiqueAnswers(pidAfterLink, { skipIfLocalAnswers: false });
      const contenu = contenuFromQuestionState(reponses);
      const next = resolveChecklistAdoptionWizardStep(contenu, 1);
      setWizardStep(next);
      persistDraft(next);
      return;
    }

    if (currentQuestion && canWriteForm) {
      const row = reponses[currentQuestion.id] ?? {};
      if (!isValidChecklistReponse(row.reponse)) {
        toast.error(CHECKLIST_INCOMPLETE_TOAST);
        return;
      }
    }

    if (!isLastStep) {
      const next = wizardStep + 1;
      setWizardStep(next);
      persistDraft(next);
      return;
    }

    if (!canWriteForm) {
      if (adoptionGuide) {
        saveAdoptionGuideDraft({ checklistVerified: true, checklistPdfVerified: false });
        navigate(ADOPTION_GUIDE_ROUTES.checklistPdf);
      } else {
        navigate("/ims/cncpp/phase3/checklist-adoption/list");
      }
      return;
    }

    try {
      await politiqueRef.current?.ensurePolitiqueLinked?.();
    } catch (e) {
      if (e?.message !== "policy") toast.error(e.message || CHECKLIST_POLITIQUE_REQUIRED_TOAST);
      return;
    }

    const pid = resolvePolitiqueId();
    if (pid == null) {
      toast.error(CHECKLIST_POLITIQUE_REQUIRED_TOAST);
      return;
    }

    const contenu = contenuFromQuestionState(reponses);
    if (!isChecklistAdoptionContenuComplete(contenu)) {
      toast.error(CHECKLIST_INCOMPLETE_TOAST);
      setWizardStep(firstIncompleteWizardStep(contenu));
      return;
    }

    let politiqueSnapshot = politiqueSnapshotRef.current;
    try {
      const row = await getPolitiquePublique(pid);
      politiqueSnapshot = politiqueSnapshotFromApiRow(row);
      politiqueSnapshotRef.current = politiqueSnapshot;
    } catch (e) {
      toast.error(e.message || "Impossible de charger la politique publique");
      return;
    }

    await hydratePolitiqueAnswers(pid, { skipIfLocalAnswers: true });

    const validationPayload = {
      contenu,
      politiquePubliqueId: pid,
    };
    writeChecklistAdoptionDraft(pid, {
      contenu,
      existingSubmissionId: existingSubmissionIdRef.current,
      wizardStep,
    });
    navigate(
      adoptionGuide ? ADOPTION_GUIDE_ROUTES.checklistVerification : CHECKLIST_ADOPTION_VERIFICATION_PATH,
      {
      state: {
        validationPayload,
        politiqueSnapshot,
        adoptionGuide: adoptionGuide || undefined,
        standaloneChecklistAdoption: { existingSubmissionId: existingSubmissionIdRef.current },
        returnAfterSave: adoptionGuide
          ? ADOPTION_GUIDE_ROUTES.checklistPdf
          : "/ims/cncpp/phase3/checklist-adoption/list",
        verificationMode: adoptionGuide ? VERIFICATION_MODE_ADOPTION_GUIDE_CHECKLIST : undefined,
        adoptionGuideBackForm: adoptionGuide ? ADOPTION_GUIDE_ROUTES.checklistForm : undefined,
      },
    }
    );
  };

  const stepLabel = isPolitiqueStep
    ? "Étape 1 — Politique publique"
    : `Question ${questionIndex + 1} sur ${CHECKLIST_ADOPTION_ALL_QUESTIONS.length}`;

  if (loadingInitial) {
    return (
      <div className="frm-form-page" style={{ padding: 48, textAlign: "center" }}>
        Chargement de la checklist…
      </div>
    );
  }

  const formBody = (
    <div className="frm-form-page">
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{EVALUATION_STEP4_STYLES}</style>
      <style>{CHECKLIST_FORM_STYLES}</style>
      <div className="frm-progress-wrap" aria-hidden>
        <div className="frm-progress-bar" style={{ width: progressPct }} />
      </div>

      <div className="frm-form-inner">
        <header className="frm-form-header">
          <div className="frm-form-icon">
            <ClipboardList size={32} strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="frm-form-title">{CHECKLIST_STEP4_TITLE}</h1>
            <p className="frm-form-subtitle">{CHECKLIST_STEP4_SUBTITLE}</p>
          </div>
        </header>

        <p className="frm-step-indicator">{stepLabel}</p>

        <section
          className={isPolitiqueStep ? undefined : "frm-politique-mount-hidden"}
          aria-hidden={!isPolitiqueStep}
        >
          {isPolitiqueStep ? (
            <h2 className="frm-part-label">{CHECKLIST_STEP4_PART_POLITIQUE}</h2>
          ) : null}
          <PolitiquePubliqueBlock
            ref={politiqueRef}
            layout="problematiques"
            sectionClassName="eval-note-form-block"
            idPrefix="checklist-adoption"
            readOnly={false}
            initialPolitiquePubliqueId={politiquePubliqueId ?? resumePid ?? null}
            onPolitiqueIdChange={onPolitiqueIdChange}
          />
        </section>

        {currentQuestion ? (
          <section className="frm-question-card">
            <span className="frm-principe-badge">{currentQuestion.principeTitle}</span>
            <p className="frm-question-text">
              Q{questionIndex + 1}. {currentQuestion.text}
            </p>
            <div className="frm-ouinon-row" role="radiogroup" aria-label="Oui, Non ou Partiellement">
              <label className="frm-ouinon-btn frm-ouinon-btn--oui">
                <input
                  type="radio"
                  name={`chk-q-${currentQuestion.id}`}
                  value="Oui"
                  checked={reponses[currentQuestion.id]?.reponse === "Oui"}
                  disabled={!canWriteForm}
                  onChange={() => setReponse(currentQuestion.id, "Oui")}
                />
                Oui
              </label>
              <label className="frm-ouinon-btn frm-ouinon-btn--non">
                <input
                  type="radio"
                  name={`chk-q-${currentQuestion.id}`}
                  value="Non"
                  checked={reponses[currentQuestion.id]?.reponse === "Non"}
                  disabled={!canWriteForm}
                  onChange={() => setReponse(currentQuestion.id, "Non")}
                />
                Non
              </label>
              <label className="frm-ouinon-btn frm-ouinon-btn--partiel">
                <input
                  type="radio"
                  name={`chk-q-${currentQuestion.id}`}
                  value="Partiellement"
                  checked={reponses[currentQuestion.id]?.reponse === "Partiellement"}
                  disabled={!canWriteForm}
                  onChange={() => setReponse(currentQuestion.id, "Partiellement")}
                />
                Partiellement
              </label>
            </div>
            <label className="frm-comment-label" htmlFor={`frm-comment-${currentQuestion.id}`}>
              Réponses / commentaires
            </label>
            <textarea
              id={`frm-comment-${currentQuestion.id}`}
              className="frm-comment-input"
              placeholder="Précisez votre réponse…"
              value={reponses[currentQuestion.id]?.commentaires ?? ""}
              disabled={!canWriteForm}
              onChange={(e) => setCommentaires(currentQuestion.id, e.target.value)}
            />
          </section>
        ) : null}
      </div>

      {!adoptionGuide ? (
        <footer className="frm-footer">
          <button type="button" className="frm-footer-btn frm-footer-btn--back" onClick={handleBack}>
            <ArrowLeft size={16} />
            Retour
          </button>
          <button type="button" className="frm-footer-btn frm-footer-btn--next" onClick={handleNext}>
            {isLastStep && canWriteForm ? "Vérifier la saisie" : "Suivant"}
            <ArrowRight size={16} />
          </button>
        </footer>
      ) : null}
    </div>
  );

  if (!adoptionGuide) return formBody;

  return (
    <AdoptionGuideShell
      activeStep="checklist-form"
      title="Checklist d'adoption"
      subtitle="Répondez aux questions de la checklist pour la politique sélectionnée."
      contentWidth="full"
      footer={
        <>
          <button type="button" className="cg-btn secondary" onClick={handleBack}>
            <ArrowLeft size={16} />
            Précédent
          </button>
          <button type="button" className="cg-btn primary" onClick={handleNext}>
            {isLastStep && canWriteForm ? "Vérifier la saisie" : "Suivant"}
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      {formBody}
    </AdoptionGuideShell>
  );
}
