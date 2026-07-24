import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ClipboardList } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import ElaborationGuideShell from "../guide/elaboration/ElaborationGuideShell";
import { ELABORATION_GUIDE_ROUTES } from "../guide/elaboration/elaborationGuideConstants";
import { loadElaborationGuideDraft, saveElaborationGuideDraft } from "../guide/elaboration/elaborationGuideDraft";
import { toast } from "sonner";
import PolitiquePubliqueBlock from "../../../phase1/activities/PolitiquePubliqueBlock";
import { canWriteCncppForm, useCncppFormNav } from "../../../../../../ims/cncppFormNav";
import { getPolitiqueCadrageContext, getPolitiquePublique } from "../../../../../../ims/phase1Api";
import { getPhase2FormalisationExAnte } from "../../../../../../ims/phase2Api";
import {
  contenuFromQuestionState,
  FORMALISATION_EX_ANTE_VERIFICATION_PATH,
  FORMALISATION_INCOMPLETE_TOAST,
  VERIFICATION_MODE_ELABORATION_GUIDE_FORMALISATION,
  FORMALISATION_POLITIQUE_REQUIRED_TOAST,
  firstIncompleteWizardStep,
  isFormalisationContenuComplete,
  isFormalisationContenuEffectivelyEmpty,
  politiqueSnapshotFromApiRow,
  readFormalisationDraft,
  reponsesFromContenu,
  resolveFormalisationWizardStep,
  writeFormalisationDraft,
} from "./formalisationElaborationBridge";
import { normalizePhase1PolitiqueId } from "../../../phase1/activities/validationProblematiquesBridge";
import { EVALUATION_STEP1_STYLES } from "../evaluation/evaluationStep1Styles";
import { EVALUATION_STEP4_STYLES } from "../evaluation/evaluationStep4Styles";
import { FORMALISATION_FORM_STYLES } from "./formalisationFormStyles";
import {
  emptyFormalisationExAnteReponses,
  FORMALISATION_EX_ANTE_QUESTIONS,
  FORMALISATION_STEP4_PART_POLITIQUE,
  FORMALISATION_STEP4_SUBTITLE,
  FORMALISATION_STEP4_TITLE,
  FORMALISATION_WIZARD_STEP_COUNT,
} from "./formalisationStep4Data";

export default function FormalisationExAnteFormPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useCncppFormNav();
  const elaborationGuide =
    Boolean(location.state?.elaborationGuide) ||
    location.pathname.includes("/elaboration-guide/formalisation-formulaire");
  const guideDraft = elaborationGuide ? loadElaborationGuideDraft() : null;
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
    if (typeof resumeStep === "number" && resumeStep >= 0 && resumeStep < FORMALISATION_WIZARD_STEP_COUNT) {
      return resumeStep;
    }
    if (elaborationGuide && guideDraft?.politiquePubliqueId != null) {
      return 1;
    }
    return 0;
  });
  const [reponses, setReponses] = useState(emptyFormalisationExAnteReponses);
  const [politiquePubliqueId, setPolitiquePubliqueId] = useState(() =>
    normalizePhase1PolitiqueId(resumePid ?? (elaborationGuide ? guideDraft?.politiquePubliqueId : null))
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

  const persistDraft = useCallback(
    (step) => {
      const pid = resolvePolitiqueId();
      if (pid == null) return;
      writeFormalisationDraft(pid, {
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
        const detail = await getPhase2FormalisationExAnte(resumeSubmissionId);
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
          const step = resolveFormalisationWizardStep(
            apiContenu,
            typeof resumeStep === "number" ? resumeStep : undefined
          );
          setWizardStep(step);
          if (pid != null) {
            writeFormalisationDraft(pid, {
              contenu: contenuFromQuestionState(reponsesFromContenu(apiContenu)),
              existingSubmissionId: detail.id,
              wizardStep: step,
            });
          }
        } else if (typeof resumeStep === "number" && resumeStep >= 0) {
          setWizardStep(Math.min(resumeStep, FORMALISATION_WIZARD_STEP_COUNT - 1));
        }
      } catch (e) {
        if (!cancelled) toast.error(e.message || "Impossible de charger la formalisation");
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
    const draft = readFormalisationDraft(pid);
    if (draft?.contenu && !isFormalisationContenuEffectivelyEmpty(draft.contenu)) {
      mergeReponses(draft.contenu);
      setWizardStep(
        resolveFormalisationWizardStep(
          draft.contenu,
          typeof resumeStep === "number" ? resumeStep : draft.wizardStep
        )
      );
    } else if (typeof resumeStep === "number" && resumeStep >= 0) {
      setWizardStep(Math.min(resumeStep, FORMALISATION_WIZARD_STEP_COUNT - 1));
    }
    if (draft?.existingSubmissionId != null) {
      existingSubmissionIdRef.current = draft.existingSubmissionId;
      getPhase2FormalisationExAnte(draft.existingSubmissionId)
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
        setReponses(emptyFormalisationExAnteReponses());
        return;
      }

      const localHasAnswers = !isFormalisationContenuEffectivelyEmpty(
        contenuFromQuestionState(reponses)
      );
      if (localHasAnswers) return;

      let cancelled = false;
      (async () => {
        try {
          const row = await getPolitiquePublique(id);
          if (!cancelled) {
            politiqueSnapshotRef.current = politiqueSnapshotFromApiRow(row);
          }
          const ctx = await getPolitiqueCadrageContext(id);
          if (cancelled) return;

          const sub = ctx?.submissions?.formalisationExAnte;
          if (sub?.id != null) {
            existingSubmissionIdRef.current = sub.id;
            getPhase2FormalisationExAnte(sub.id)
              .then((d) => {
                if (!cancelled) setExistingDetail(d);
              })
              .catch(() => {
                if (!cancelled) setExistingDetail(null);
              });
          } else {
            existingSubmissionIdRef.current = null;
            setExistingDetail(null);
          }

          const draft = readFormalisationDraft(id);
          if (draft?.existingSubmissionId != null) {
            existingSubmissionIdRef.current = draft.existingSubmissionId;
            getPhase2FormalisationExAnte(draft.existingSubmissionId)
              .then((d) => {
                if (!cancelled) setExistingDetail(d);
              })
              .catch(() => {
                if (!cancelled) setExistingDetail(null);
              });
          }

          const draftHasAnswers =
            draft?.contenu && !isFormalisationContenuEffectivelyEmpty(draft.contenu);
          const apiContenu = sub?.payload?.contenu;
          const apiHasAnswers =
            apiContenu &&
            typeof apiContenu === "object" &&
            !isFormalisationContenuEffectivelyEmpty(apiContenu);

          if (draftHasAnswers) {
            mergeReponses(draft.contenu);
            setWizardStep(resolveFormalisationWizardStep(draft.contenu, draft.wizardStep));
          } else if (apiHasAnswers && !resumeSubmissionId) {
            mergeReponses(apiContenu);
            setWizardStep(resolveFormalisationWizardStep(apiContenu, 1));
          }
        } catch {
          /* ignore */
        }
      })();
      return () => {
        cancelled = true;
      };
    },
    [mergeReponses, reponses, resumeSubmissionId]
  );

  useEffect(() => {
    if (wizardStep < 1) return;
    const pid = resolvePolitiqueId();
    if (pid == null) return;
    const t = window.setTimeout(() => persistDraft(wizardStep), 300);
    return () => window.clearTimeout(t);
  }, [reponses, wizardStep, resolvePolitiqueId, persistDraft]);

  const progressPct = `${((wizardStep + 1) / FORMALISATION_WIZARD_STEP_COUNT) * 100}%`;
  const isPolitiqueStep = wizardStep === 0 && !elaborationGuide;
  const questionIndex = wizardStep - 1;
  const currentQuestion =
    questionIndex >= 0 && questionIndex < FORMALISATION_EX_ANTE_QUESTIONS.length
      ? FORMALISATION_EX_ANTE_QUESTIONS[questionIndex]
      : null;
  const isLastStep = wizardStep === FORMALISATION_WIZARD_STEP_COUNT - 1;

  const setOuiNon = (qid, value) => {
    setReponses((prev) => ({
      ...prev,
      [qid]: { ...prev[qid], ouiNon: value },
    }));
  };

  const setCommentaires = (qid, value) => {
    setReponses((prev) => ({
      ...prev,
      [qid]: { ...prev[qid], commentaires: value },
    }));
  };

  useEffect(() => {
    if (!elaborationGuide) return;
    if (!guideDraft?.evaluationVerified) {
      navigate(ELABORATION_GUIDE_ROUTES.evaluationStep1, { replace: true });
    } else if (!guideDraft?.politiqueVerified) {
      navigate(ELABORATION_GUIDE_ROUTES.politiqueVerification, { replace: true });
    }
  }, [elaborationGuide, guideDraft?.evaluationVerified, guideDraft?.politiqueVerified, navigate]);

  const handleBack = () => {
    if (wizardStep > 0) {
      if (elaborationGuide && wizardStep === 1) {
        navigate(ELABORATION_GUIDE_ROUTES.formalisationStep4);
        return;
      }
      const prev = wizardStep - 1;
      setWizardStep(prev);
      persistDraft(prev);
      return;
    }
    if (elaborationGuide) {
      navigate(ELABORATION_GUIDE_ROUTES.formalisationStep4);
      return;
    }
    navigate("/ims/cncpp/phase2/formalisation");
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
        toast.error(FORMALISATION_POLITIQUE_REQUIRED_TOAST);
        return;
      }
      setPolitiquePubliqueId(pidAfterLink);
      const next = 1;
      setWizardStep(next);
      persistDraft(next);
      return;
    }

    if (currentQuestion && canWriteForm) {
      const row = reponses[currentQuestion.id] ?? {};
      const ouiNon = String(row.ouiNon ?? "").trim();
      if (ouiNon !== "Oui" && ouiNon !== "Non") {
        toast.error(FORMALISATION_INCOMPLETE_TOAST);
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
      if (elaborationGuide) {
        saveElaborationGuideDraft({ formalisationVerified: true });
        navigate(ELABORATION_GUIDE_ROUTES.documentElaborationPdf);
      } else {
        navigate("/ims/cncpp/phase2/formalisation-ex-ante/list");
      }
      return;
    }

    try {
      await politiqueRef.current?.ensurePolitiqueLinked?.();
    } catch (e) {
      if (e?.message !== "policy") toast.error(e.message || FORMALISATION_POLITIQUE_REQUIRED_TOAST);
      return;
    }

    const pid = resolvePolitiqueId();
    if (pid == null) {
      toast.error(FORMALISATION_POLITIQUE_REQUIRED_TOAST);
      return;
    }

    const contenu = contenuFromQuestionState(reponses);
    if (!isFormalisationContenuComplete(contenu)) {
      toast.error(FORMALISATION_INCOMPLETE_TOAST);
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

    try {
      const ctx = await getPolitiqueCadrageContext(pid);
      const sub = ctx?.submissions?.formalisationExAnte;
      if (sub?.id != null) existingSubmissionIdRef.current = sub.id;
    } catch {
      /* ignore */
    }

    const validationPayload = {
      contenu,
      politiquePubliqueId: pid,
    };
    writeFormalisationDraft(pid, {
      contenu,
      existingSubmissionId: existingSubmissionIdRef.current,
      wizardStep,
    });
    navigate(FORMALISATION_EX_ANTE_VERIFICATION_PATH, {
      state: {
        validationPayload,
        politiqueSnapshot,
        standaloneFormalisation: { existingSubmissionId: existingSubmissionIdRef.current },
        verificationMode: elaborationGuide
          ? VERIFICATION_MODE_ELABORATION_GUIDE_FORMALISATION
          : undefined,
        elaborationGuideBackForm: elaborationGuide
          ? ELABORATION_GUIDE_ROUTES.formalisationForm
          : undefined,
        ...(elaborationGuide
          ? {}
          : { returnAfterSave: "/ims/cncpp/phase2/formalisation-ex-ante/list" }),
      },
    });
  };

  const stepLabel = isPolitiqueStep
    ? "Étape 1 — Politique publique"
    : `Question ${questionIndex + 1} sur ${FORMALISATION_EX_ANTE_QUESTIONS.length}`;

  if (loadingInitial) {
    return (
      <div className="frm-form-page" style={{ padding: 48, textAlign: "center" }}>
        Chargement de la formalisation…
      </div>
    );
  }

  const formBody = (
    <div className="frm-form-page">
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{EVALUATION_STEP4_STYLES}</style>
      <style>{FORMALISATION_FORM_STYLES}</style>
      <div className="frm-progress-wrap" aria-hidden>
        <div className="frm-progress-bar" style={{ width: progressPct }} />
      </div>

      <div className="frm-form-inner">
        <header className="frm-form-header">
          <div className="frm-form-icon">
            <ClipboardList size={32} strokeWidth={1.5} />
          </div>
          <div>
            <h1 className="frm-form-title">{FORMALISATION_STEP4_TITLE}</h1>
            <p className="frm-form-subtitle">{FORMALISATION_STEP4_SUBTITLE}</p>
          </div>
        </header>

        <p className="frm-step-indicator">{stepLabel}</p>

        <section
          className={isPolitiqueStep ? undefined : "frm-politique-mount-hidden"}
          aria-hidden={!isPolitiqueStep}
        >
          {isPolitiqueStep ? (
            <h2 className="frm-part-label">{FORMALISATION_STEP4_PART_POLITIQUE}</h2>
          ) : null}
          <PolitiquePubliqueBlock
            ref={politiqueRef}
            layout="problematiques"
            sectionClassName="eval-note-form-block"
            idPrefix="formalisation-ex-ante"
            readOnly={false}
            initialPolitiquePubliqueId={politiquePubliqueId ?? resumePid ?? null}
            onPolitiqueIdChange={onPolitiqueIdChange}
          />
        </section>

        {currentQuestion ? (
          <section className="frm-question-card">
            <p className="frm-question-text">
              Q{questionIndex + 1}. {currentQuestion.text}
            </p>
            <div className="frm-ouinon-row" role="radiogroup" aria-label="Oui ou Non">
              <label className="frm-ouinon-btn frm-ouinon-btn--oui">
                <input
                  type="radio"
                  name={`frm-q-${currentQuestion.id}`}
                  value="Oui"
                  checked={reponses[currentQuestion.id]?.ouiNon === "Oui"}
                  disabled={!canWriteForm}
                  onChange={() => setOuiNon(currentQuestion.id, "Oui")}
                />
                Oui
              </label>
              <label className="frm-ouinon-btn frm-ouinon-btn--non">
                <input
                  type="radio"
                  name={`frm-q-${currentQuestion.id}`}
                  value="Non"
                  checked={reponses[currentQuestion.id]?.ouiNon === "Non"}
                  disabled={!canWriteForm}
                  onChange={() => setOuiNon(currentQuestion.id, "Non")}
                />
                Non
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

      {!elaborationGuide ? (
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

  if (!elaborationGuide) return formBody;

  return (
    <ElaborationGuideShell
      activeStep="formalisation-form"
      title="Formalisation ex ante"
      subtitle="Répondez aux questions de formalisation pour la politique sélectionnée."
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
    </ElaborationGuideShell>
  );
}
