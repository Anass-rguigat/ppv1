import React, { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { canWriteCncppForm, useCncppFormNav } from "../../../../../../ims/cncppFormNav";
import { getPolitiqueCadrageContext } from "../../../../../../ims/phase1Api";
import EvaluationExAnteStep1 from "./EvaluationExAnteStep1";
import EvaluationExAnteStep2 from "./EvaluationExAnteStep2";
import EvaluationExAnteStep3 from "./EvaluationExAnteStep3";
import EvaluationExAnteStep4 from "./EvaluationExAnteStep4";
import {
  EVALUATION_NOTE_EMPTY_FORM_TOAST,
  EVALUATION_NOTE_VERIFICATION_PATH,
  isEvaluationNoteContenuEffectivelyEmpty,
  VERIFICATION_MODE_STANDALONE_EVALUATION_NOTE,
  writeStandaloneEvaluationNoteDraft,
} from "./evaluationElaborationBridge";

const TOTAL_STEPS = 4;

export default function EvaluationExAntePage() {
  const navigate = useNavigate();
  const { user, canWrite } = useCncppFormNav();
  const [step, setStep] = useState(1);
  const [existingDetail, setExistingDetail] = useState(null);
  const step4Ref = useRef(null);
  const existingSubmissionIdRef = useRef(null);
  const canWriteForm = canWriteCncppForm(user, existingDetail);

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
    else navigate("/ims/cncpp/phase2");
  };

  const handleNext = async () => {
    if (step < 4) {
      if (step === 3 && !canWrite) {
        navigate("/ims/cncpp/phase2/evaluation-note/list");
        return;
      }
      setStep(step + 1);
      return;
    }

    if (!canWriteForm) {
      navigate("/ims/cncpp/phase2/evaluation-note/list");
      return;
    }

    const payload = step4Ref.current?.getPayload?.();
    if (!payload?.contenu) {
      toast.error("Formulaire indisponible");
      return;
    }
    if (isEvaluationNoteContenuEffectivelyEmpty(payload.contenu)) {
      toast.error(EVALUATION_NOTE_EMPTY_FORM_TOAST);
      return;
    }

    try {
      await step4Ref.current?.ensurePolitiqueLinked?.();
    } catch (e) {
      if (e?.message !== "policy") toast.error(e.message || "Politique publique requise");
      return;
    }

    const pid = step4Ref.current?.getPolitiquePubliqueId?.();
    if (pid != null) {
      const cachedSid = step4Ref.current?.getExistingSubmissionId?.();
      if (cachedSid != null) {
        existingSubmissionIdRef.current = cachedSid;
      } else {
        try {
          const ctx = await getPolitiqueCadrageContext(pid);
          const sub = ctx?.submissions?.evaluationNote;
          if (sub?.id != null) existingSubmissionIdRef.current = sub.id;
        } catch {
          /* ignore */
        }
      }
    }

    writeStandaloneEvaluationNoteDraft(pid, {
      contenu: payload.contenu,
      existingSubmissionId: existingSubmissionIdRef.current,
    });

    navigate(EVALUATION_NOTE_VERIFICATION_PATH, {
      state: {
        validationPayload: { contenu: payload.contenu, politiquePubliqueId: pid },
        verificationMode: VERIFICATION_MODE_STANDALONE_EVALUATION_NOTE,
        standaloneEvaluationNote: { existingSubmissionId: existingSubmissionIdRef.current },
        returnAfterSave: "/ims/cncpp/phase2/evaluation-note/list",
      },
    });
  };

  const progressPct =
    step === 1 ? "25%" : step === 2 ? "50%" : step === 3 ? "75%" : "100%";

  return (
    <div className="eval-container">
      <style>{`
        .eval-container {
          margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
          padding: 32px 40px 120px;
          background: #ffffff;
          min-height: calc(100vh - 64px);
          font-family: 'Inter', system-ui, sans-serif;
          color: #1e293b;
        }

        .eval-stepper-container {
          position: fixed;
          top: var(--gov-header-h, 68px);
          left: var(--gov-sidebar-w, 280px);
          right: 0;
          height: 4px;
          background: #f1f5f9;
          z-index: 1001;
          transition: left var(--gov-transition, 300ms);
        }

        :global(.gov-collapsed) .eval-stepper-container {
          left: var(--gov-sidebar-collapsed-w, 72px);
        }

        .eval-progress-bar {
          height: 100%;
          background: #16a34a;
          transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .eval-main-content {
          max-width: 1320px;
          margin: 0 auto;
        }

        .eval-footer-nav {
          position: fixed;
          bottom: 0;
          right: 0;
          left: var(--gov-sidebar-w, 280px);
          background: #ffffff;
          padding: 20px 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid #e2e8f0;
          z-index: 1000;
          transition: left var(--gov-transition, 300ms);
        }

        :global(.gov-collapsed) .eval-footer-nav {
          left: var(--gov-sidebar-collapsed-w, 72px);
        }

        .eval-btn-footer {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
        }

        .eval-btn-footer-back {
          background: #f1f5f9;
          color: #475569;
        }

        .eval-btn-footer-back:hover {
          background: #e2e8f0;
        }

        .eval-btn-footer-next {
          background: #00402f;
          color: #ffffff;
        }

        .eval-btn-footer-next:hover {
          background: #064e3b;
        }

        @media (max-width: 1024px) {
          .eval-container {
            margin: 0 !important;
            padding: 20px 16px max(120px, calc(96px + env(safe-area-inset-bottom))) !important;
            min-width: 0;
            overflow-x: clip;
          }

          .eval-container > .eval-stepper-container {
            position: relative !important;
            top: auto !important;
            left: 0 !important;
            width: 100%;
            border-radius: 0;
          }

          .eval-main-content {
            max-width: 100%;
            min-width: 0;
          }

          .eval-footer-nav {
            left: 0 !important;
            right: 0 !important;
            padding: 16px max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
          }
        }

        @media (max-width: 640px) {
          .eval-container {
            padding: 16px 12px max(200px, calc(168px + env(safe-area-inset-bottom))) !important;
            scroll-padding-bottom: max(200px, calc(168px + env(safe-area-inset-bottom)));
          }

          .eval-footer-nav {
            flex-direction: column;
            align-items: stretch;
            gap: 10px;
          }

          .eval-btn-footer {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>

      <div className="eval-stepper-container">
        <div className="eval-progress-bar" style={{ width: progressPct }} />
      </div>

      <div className="eval-main-content">
        {step === 1 && <EvaluationExAnteStep1 />}
        {step === 2 && <EvaluationExAnteStep2 />}
        {step === 3 && <EvaluationExAnteStep3 />}
        {step === 4 && (
          <EvaluationExAnteStep4
            ref={step4Ref}
            readOnly={!canWriteForm}
            onExistingDetailChange={setExistingDetail}
          />
        )}
      </div>

      <footer className="eval-footer-nav">
        <button type="button" className="eval-btn-footer eval-btn-footer-back" onClick={handleBack}>
          <ArrowLeft size={16} />
          Retour
        </button>
        <button type="button" className="eval-btn-footer eval-btn-footer-next" onClick={handleNext}>
          {step < 4 ? "Suivant" : canWriteForm ? "Vérifier avant enregistrement" : "Suivant"}
          <ArrowRight size={16} />
        </button>
      </footer>
    </div>
  );
}
