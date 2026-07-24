import React, { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCncppFormNav } from "../../../../../../ims/cncppFormNav";
import ChecklistStep1 from "./ChecklistStep1";
import ChecklistStep2 from "./ChecklistStep2";
import ChecklistStep3 from "./ChecklistStep3";

const TOTAL_STEPS = 3;

export default function ChecklistPage() {
  const navigate = useNavigate();
  const { goFormOrList } = useCncppFormNav();
  const [step, setStep] = useState(1);

  const handleBack = () => {
    if (step > 1) {
      setStep((s) => s - 1);
      return;
    }
    navigate("/ims/cncpp/phase3");
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
      return;
    }
    goFormOrList("/ims/cncpp/phase3/checklist-adoption", "checklist");
  };

  const progressPct = step === 1 ? "33.33%" : step === 2 ? "66.66%" : "100%";
  const isLastStep = step >= TOTAL_STEPS;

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

        /* ── Responsive : tablette & mobile ───────────────── */
        @media (max-width: 1024px) {
          .eval-container {
            margin: 0 !important;
            padding: 20px 16px max(120px, calc(96px + env(safe-area-inset-bottom))) !important;
            min-width: 0;
            overflow-x: clip;
            scroll-padding-bottom: max(120px, calc(96px + env(safe-area-inset-bottom)));
          }

          .eval-container > .eval-stepper-container {
            position: relative !important;
            top: auto !important;
            left: 0 !important;
            right: auto;
            width: 100%;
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
            white-space: normal;
            text-align: center;
            line-height: 1.35;
          }
        }
      `}</style>

      <div className="eval-stepper-container">
        <div className="eval-progress-bar" style={{ width: progressPct }} />
      </div>

      <div className="eval-main-content">
        {step === 1 && <ChecklistStep1 />}
        {step === 2 && <ChecklistStep2 />}
        {step === 3 && <ChecklistStep3 />}
      </div>

      <footer className="eval-footer-nav">
        <button type="button" className="eval-btn-footer eval-btn-footer-back" onClick={handleBack}>
          <ArrowLeft size={16} />
          Retour
        </button>
        <button type="button" className="eval-btn-footer eval-btn-footer-next" onClick={handleNext}>
          {isLastStep ? "Terminer" : "Suivant"}
          <ArrowRight size={16} />
        </button>
      </footer>
    </div>
  );
}
