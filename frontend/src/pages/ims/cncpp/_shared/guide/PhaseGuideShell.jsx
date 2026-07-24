import React, { useEffect, useMemo } from "react";
import { ArrowLeft, BookOpen, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { scrollImsToTop } from "../../../_shared/scrollImsToTop";
import {
  CNC_PP_NEW_POLICY_GUIDE_LABEL,
  CNC_PP_NEW_POLICY_GUIDE_PROGRESS_ARIA,
} from "./newPolicyGuideLabels";

const DEFAULT_STEPS = [{ key: "start", label: "Début" }];
const DEFAULT_PHASES = [{ id: "main", shortLabel: "Étapes", label: "Parcours", stepKeys: ["start"] }];

function useGuideProgress(activeStep, guideSteps, guidePhases) {
  return useMemo(() => {
    const stepIndex = Math.max(0, guideSteps.findIndex((s) => s.key === activeStep));
    const currentStep = guideSteps[stepIndex] ?? guideSteps[0];
    const totalSteps = guideSteps.length;
    const percent = Math.min(100, Math.round(((stepIndex + 1) / totalSteps) * 100));

    let phaseIndex = 0;
    let subIndex = 0;
    let subTotal = 1;

    for (let i = 0; i < guidePhases.length; i++) {
      const phase = guidePhases[i];
      const idx = phase.stepKeys.indexOf(activeStep);
      if (idx >= 0) {
        phaseIndex = i;
        subIndex = idx;
        subTotal = phase.stepKeys.length;
        break;
      }
    }

    const currentPhase = guidePhases[phaseIndex];
    const phases = guidePhases.map((phase, i) => {
      const lastKey = phase.stepKeys[phase.stepKeys.length - 1];
      const lastIdx = guideSteps.findIndex((s) => s.key === lastKey);
      let status = "upcoming";
      if (stepIndex > lastIdx) status = "done";
      else if (i === phaseIndex) status = "active";
      return { ...phase, status };
    });

    const phaseCount = Math.max(1, guidePhases.length);
    const phasePercent = Math.min(100, Math.round(((phaseIndex + 1) / phaseCount) * 100));

    return {
      stepIndex,
      totalSteps,
      percent,
      phasePercent,
      currentStep,
      currentPhase,
      phaseIndex,
      subIndex,
      subTotal,
      phases,
    };
  }, [activeStep, guideSteps, guidePhases]);
}

function GuideProgress({ activeStep, guideSteps, guidePhases, progressAriaLabel }) {
  const {
    stepIndex,
    totalSteps,
    phasePercent,
    currentStep,
    currentPhase,
    subIndex,
    subTotal,
    phases,
  } = useGuideProgress(activeStep, guideSteps, guidePhases);

  return (
    <nav className="cg-progress" aria-label={progressAriaLabel}>
      <div className="cg-progress-summary">
        <div className="cg-progress-summary-top">
          <span className="cg-progress-phase-name">{currentPhase.label}</span>
          <span className="cg-progress-counter">
            Étape {stepIndex + 1} sur {totalSteps}
          </span>
        </div>
        <p className="cg-progress-current" id="cg-progress-current-step">
          {currentStep.label}
          {subTotal > 1 ? (
            <span className="cg-progress-sub">
              {" "}
              · {subIndex + 1}/{subTotal} dans cette section
            </span>
          ) : null}
        </p>
        <div className="cg-progress-bar" role="progressbar" aria-valuenow={phasePercent} aria-valuemin={0} aria-valuemax={100} aria-labelledby="cg-progress-current-step">
          <div className="cg-progress-bar-fill" style={{ width: `${phasePercent}%` }} />
        </div>
      </div>

      <ol
        className="cg-phase-stepper"
        style={{ "--cg-phase-count": phases.length }}
      >
        {phases.map((phase, i) => (
          <li
            key={phase.id}
            className={`cg-phase-step cg-phase-step--${phase.status}`}
            aria-current={phase.status === "active" ? "step" : undefined}
          >
            <div className="cg-phase-step-inner">
              <span className="cg-phase-dot" aria-hidden>
                {phase.status === "done" ? <Check size={12} strokeWidth={3} /> : i + 1}
              </span>
              <span className="cg-phase-label">{phase.shortLabel}</span>
            </div>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function PhaseGuideShell({
  activeStep,
  title,
  subtitle,
  children,
  footer,
  onBack,
  backLabel = "Retour",
  contentWidth = "default",
  guideSteps = DEFAULT_STEPS,
  guidePhases = DEFAULT_PHASES,
  badge = CNC_PP_NEW_POLICY_GUIDE_LABEL,
  homeRoute = "/ims/cncpp",
  progressAriaLabel = CNC_PP_NEW_POLICY_GUIDE_PROGRESS_ARIA,
}) {
  const navigate = useNavigate();

  useEffect(() => {
    scrollImsToTop();
  }, [activeStep]);

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    navigate(homeRoute);
  };

  return (
    <div className="cg-page">
      <style>{`
        .cg-page {
          margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
          padding: 32px 40px 100px;
          background: #ffffff;
          min-height: calc(100vh - 64px);
          font-family: 'Inter', system-ui, sans-serif;
        }
        .cg-inner { max-width: 960px; margin: 0 auto; width: 100%; }
        .cg-inner.cg-inner--validation { max-width: 1300px; }
        .cg-inner.cg-inner--full { max-width: none; width: 100%; }
        .cg-header {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 28px;
        }
        .cg-icon {
          width: 80px;
          height: 80px;
          background: #eaf4eb;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .cg-badge {
          display: inline-block;
          font-size: 12px;
          font-weight: 700;
          color: #00402f;
          background: #eaf4eb;
          padding: 4px 10px;
          border-radius: 6px;
          margin-bottom: 10px;
        }
        .cg-title {
          font-size: 26px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 8px;
        }
        .cg-subtitle {
          font-size: 14px;
          color: #475569;
          line-height: 1.5;
          margin: 0;
          max-width: 800px;
        }
        .cg-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 6px;
          background: #fff;
          border: 1px solid #cbd5e1;
          color: #0f172a;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 4px;
          flex-shrink: 0;
        }
        .cg-back:hover { background: #f8fafc; }

        .cg-progress {
          margin-bottom: 28px;
          padding: 20px 22px;
          background: linear-gradient(180deg, #f8fcf9 0%, #ffffff 100%);
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          box-shadow: 0 1px 2px rgba(0, 64, 47, 0.04);
        }
        .cg-progress-summary { margin-bottom: 24px; }
        .cg-progress-summary-top {
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          justify-content: space-between;
          gap: 8px 16px;
          margin-bottom: 4px;
        }
        .cg-progress-phase-name {
          font-size: 13px;
          font-weight: 700;
          color: #00402f;
          letter-spacing: 0.02em;
          text-transform: uppercase;
        }
        .cg-progress-counter {
          font-size: 12px;
          font-weight: 600;
          color: #64748b;
        }
        .cg-progress-current {
          margin: 0 0 12px;
          font-size: 15px;
          font-weight: 600;
          color: #0f172a;
          line-height: 1.4;
        }
        .cg-progress-sub {
          font-weight: 500;
          color: #64748b;
          font-size: 13px;
        }
        .cg-progress-bar {
          height: 6px;
          border-radius: 999px;
          background: #e2e8f0;
          overflow: hidden;
        }
        .cg-progress-bar-fill {
          height: 100%;
          border-radius: 999px;
          background: linear-gradient(90deg, #16a34a 0%, #00402f 100%);
          transition: width 0.35s ease;
        }

        .cg-phase-stepper {
          --cg-dot-size: 32px;
          --cg-track-y: calc(var(--cg-dot-size) / 2);
          list-style: none;
          margin: 4px 0 0;
          padding: 0 4px 6px;
          display: grid;
          grid-template-columns: repeat(var(--cg-phase-count, 4), minmax(0, 1fr));
          gap: 0;
          align-items: start;
          position: relative;
        }
        .cg-phase-stepper::before {
          content: "";
          position: absolute;
          top: var(--cg-track-y);
          left: calc(100% / var(--cg-phase-count) / 2);
          right: calc(100% / var(--cg-phase-count) / 2);
          height: 2px;
          background: #e2e8f0;
          transform: translateY(-50%);
          z-index: 0;
          pointer-events: none;
        }
        .cg-phase-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 0;
          position: relative;
          z-index: 1;
          padding: 0 4px;
        }
        .cg-phase-step:not(:last-child)::after {
          content: "";
          position: absolute;
          top: var(--cg-track-y);
          left: calc(50% + var(--cg-dot-size) / 2);
          width: calc(100% - var(--cg-dot-size));
          height: 2px;
          transform: translateY(-50%);
          background: #e2e8f0;
          z-index: 0;
          pointer-events: none;
        }
        .cg-phase-step--done:not(:last-child)::after {
          background: #86efac;
        }
        .cg-phase-step--active:not(:last-child)::after {
          background: linear-gradient(90deg, #16a34a 0%, #e2e8f0 100%);
        }
        .cg-phase-step-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          width: 100%;
          max-width: 140px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }
        .cg-phase-dot {
          width: var(--cg-dot-size);
          height: var(--cg-dot-size);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 700;
          border: 2px solid #cbd5e1;
          background: #fff;
          color: #94a3b8;
          transition: all 0.2s ease;
          flex-shrink: 0;
        }
        .cg-phase-step--done .cg-phase-dot {
          border-color: #16a34a;
          background: #16a34a;
          color: #fff;
        }
        .cg-phase-step--active .cg-phase-dot {
          border-color: #00402f;
          background: #00402f;
          color: #fff;
          box-shadow: 0 0 0 4px rgba(0, 64, 47, 0.12);
        }
        .cg-phase-label {
          font-size: 11px;
          font-weight: 600;
          color: #94a3b8;
          text-align: center;
          line-height: 1.3;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 100%;
          padding: 0 2px;
        }
        .cg-phase-step--done .cg-phase-label { color: #15803d; }
        .cg-phase-step--active .cg-phase-label { color: #00402f; font-weight: 700; }

        @media (max-width: 720px) {
          .cg-progress { padding: 16px; }
          .cg-phase-stepper {
            --cg-dot-size: 28px;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: thin;
            grid-template-columns: repeat(var(--cg-phase-count, 4), minmax(72px, 1fr));
          }
          .cg-phase-label {
            font-size: 10px;
            white-space: normal;
            max-width: 72px;
          }
        }

        .cg-footer {
          position: fixed;
          bottom: 0;
          left: var(--gov-sidebar-w, 280px);
          right: 0;
          background: #fff;
          border-top: 1px solid #e2e8f0;
          padding: 20px 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.05);
          z-index: 1000;
          transition: left var(--gov-transition, 300ms);
        }
        :global(.gov-collapsed) .cg-footer {
          left: var(--gov-sidebar-collapsed-w, 72px);
        }
        .cg-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          border: none;
          transition: all 0.2s;
        }
        .cg-btn.secondary { background: #f1f5f9; color: #475569; }
        .cg-btn.secondary:hover { background: #e2e8f0; }
        .cg-btn.primary { background: #00402f; color: #fff; }
        .cg-btn.primary:hover { background: #064e3b; }
        .cg-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .cg-verify-panel {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 24px 28px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }
        .cg-termine-wrap {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
          width: 100%;
        }
        .cg-termine-panel {
          width: 100%;
          max-width: 640px;
          text-align: center;
          padding: 40px 32px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .cg-termine-panel h2 {
          margin: 0 0 12px;
          font-size: 20px;
          font-weight: 700;
          color: #00402f;
        }
        .cg-termine-panel p {
          margin: 0;
          font-size: 15px;
          color: #475569;
          line-height: 1.65;
          max-width: 520px;
        }
        .cg-download-panel {
          width: 100%;
          max-width: 560px;
          margin: 0 auto;
          padding: 36px 28px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
        }
        .cg-download-icon {
          width: 56px;
          height: 56px;
          margin: 0 auto 20px;
          border-radius: 50%;
          background: #ecfdf5;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .cg-download-icon--muted { background: #f1f5f9; }
        .cg-download-status,
        .cg-download-warning {
          margin: 0;
          font-size: 14px;
          line-height: 1.6;
          max-width: 480px;
        }
        .cg-download-status { color: #64748b; }
        .cg-download-warning { color: #b45309; }
        .cg-download-message {
          margin: 0 0 20px;
          font-size: 15px;
          color: #475569;
          line-height: 1.65;
          max-width: 480px;
        }
        .cg-download-inline {
          display: inline;
          padding: 0;
          margin: 0;
          border: none;
          background: none;
          font: inherit;
          font-weight: 700;
          color: #00402f;
          text-decoration: underline;
          text-underline-offset: 3px;
          cursor: pointer;
        }
        .cg-download-inline:hover:not(:disabled) { color: #16a34a; }
        .cg-download-inline:disabled {
          color: #94a3b8;
          cursor: not-allowed;
          text-decoration: none;
        }
        .cg-download-zone {
          width: 100%;
          max-width: 400px;
          padding: 20px 24px;
          border-radius: 12px;
          border: 2px dashed #bbf7d0;
          background: linear-gradient(180deg, #f0fdf4 0%, #ffffff 100%);
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          transition: border-color 0.2s, background 0.2s, transform 0.15s;
        }
        .cg-download-zone:hover:not(:disabled) {
          border-color: #16a34a;
          background: #ecfdf5;
          transform: translateY(-1px);
        }
        .cg-download-zone:disabled {
          opacity: 0.55;
          cursor: not-allowed;
          border-color: #e2e8f0;
          background: #f8fafc;
        }
        .cg-download-zone-icon {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: #00402f;
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 4px;
        }
        .cg-download-zone:disabled .cg-download-zone-icon {
          background: #94a3b8;
        }
        .cg-download-zone-title {
          font-size: 14px;
          font-weight: 700;
          color: #00402f;
        }
        .cg-download-zone-hint {
          font-size: 12px;
          color: #64748b;
        }
        .cg-hint {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-left: 4px solid #16a34a;
          border-radius: 8px;
          padding: 14px 18px;
          margin-bottom: 24px;
          font-size: 13px;
          color: #166534;
          line-height: 1.5;
        }
      `}</style>

      <header className="cg-header">
        <div className="cg-icon">
          <BookOpen size={32} strokeWidth={2.5} color="#00402f" />
        </div>
        <div style={{ flex: 1 }}>
          <span className="cg-badge">{badge}</span>
          <h1 className="cg-title">{title}</h1>
          {subtitle ? <p className="cg-subtitle">{subtitle}</p> : null}
        </div>
        <button type="button" className="cg-back" onClick={handleBack}>
          <ArrowLeft size={16} />
          {backLabel}
        </button>
      </header>

      <div
        className={`cg-inner${
          contentWidth === "validation"
            ? " cg-inner--validation"
            : contentWidth === "full"
              ? " cg-inner--full"
              : ""
        }`}
      >
        <GuideProgress
          activeStep={activeStep}
          guideSteps={guideSteps}
          guidePhases={guidePhases}
          progressAriaLabel={progressAriaLabel}
        />
        {children}
      </div>

      {footer ? <footer className="cg-footer">{footer}</footer> : null}
    </div>
  );
}
