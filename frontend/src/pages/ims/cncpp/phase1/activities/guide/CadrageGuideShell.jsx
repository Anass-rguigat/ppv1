import React, { useEffect, useMemo } from "react";
import { ArrowLeft, BookOpen, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { scrollImsToTop } from "../../../../_shared/scrollImsToTop";
import { CADRAGE_GUIDE_PHASE1_HOME } from "./cadrageGuideConstants";
import {
  cncppNewPolicyGuideBadge,
  CNC_PP_NEW_POLICY_GUIDE_PROGRESS_ARIA,
} from "../../../_shared/guide/newPolicyGuideLabels";

/** Toutes les micro-étapes (ordre du parcours) — utilisé pour le calcul de progression. */
const STEPS = [
  { key: "politique", label: "Politique publique" },
  { key: "politique-verify", label: "Vérification politique" },
  { key: "objectifs", label: "Objectifs" },
  { key: "objectifs-verify", label: "Vérification objectifs" },
  { key: "validation-1", label: "Modèle de la note" },
  { key: "validation-2", label: "Objectifs par section" },
  { key: "champ-application", label: "Champ d'application" },
  { key: "champ-verify", label: "Vérification champ" },
  { key: "interdep-1", label: "Cartographie des interdépendances" },
  { key: "interdep-2", label: "Étude des interdépendances" },
  { key: "interdep-form", label: "Matrice interdépendances" },
  { key: "interdep-verify", label: "Vérification matrice" },
  { key: "interdep-pdf", label: "Document interdépendances" },
  { key: "validation-finale-1", label: "Modèle de la note (fin)" },
  { key: "validation-finale-2", label: "Objectifs par section (fin)" },
  { key: "gouvernance", label: "Mise en œuvre et gouvernance" },
  { key: "gouvernance-verify", label: "Vérification gouvernance" },
  { key: "pp-1", label: "Introduction parties prenantes" },
  { key: "pp-2", label: "Étude parties prenantes" },
  { key: "pp-form", label: "Matrice parties prenantes" },
  { key: "pp-verify", label: "Vérification parties prenantes" },
  { key: "pp-pdf", label: "Document parties prenantes" },
  { key: "risques-1", label: "Introduction risques" },
  { key: "risques-2", label: "Cotation des risques" },
  { key: "risques-form", label: "Matrice des risques" },
  { key: "risques-verify", label: "Vérification risques" },
  { key: "risques-pdf", label: "Document risques" },
  { key: "document-cadrage-pdf", label: "Document de cadrage" },
  { key: "termine", label: "Parcours terminé" },
];

/** Phases affichées à l'utilisateur (stepper principal). */
const GUIDE_PHASES = [
  {
    id: "politique",
    shortLabel: "Politique",
    label: "Politique & objectifs",
    stepKeys: ["politique", "politique-verify", "objectifs", "objectifs-verify"],
  },
  {
    id: "modele",
    shortLabel: "Modèle",
    label: "Modèle de la note",
    stepKeys: ["validation-1", "validation-2"],
  },
  {
    id: "champ",
    shortLabel: "Champ",
    label: "Champ d'application",
    stepKeys: ["champ-application", "champ-verify"],
  },
  {
    id: "interdep",
    shortLabel: "Interdép.",
    label: "Interdépendances",
    stepKeys: ["interdep-1", "interdep-2", "interdep-form", "interdep-verify", "interdep-pdf"],
  },
  {
    id: "validation-finale",
    shortLabel: "Validation",
    label: "Validation du cadrage",
    stepKeys: ["validation-finale-1", "validation-finale-2"],
  },
  {
    id: "gouvernance",
    shortLabel: "Gouvernance",
    label: "Mise en œuvre",
    stepKeys: ["gouvernance", "gouvernance-verify"],
  },
  {
    id: "pp",
    shortLabel: "Parties",
    label: "Parties prenantes",
    stepKeys: ["pp-1", "pp-2", "pp-form", "pp-verify", "pp-pdf"],
  },
  {
    id: "risques",
    shortLabel: "Risques",
    label: "Matrice des risques",
    stepKeys: ["risques-1", "risques-2", "risques-form", "risques-verify", "risques-pdf"],
  },
  {
    id: "final",
    shortLabel: "Finalisation",
    label: "Document & fin",
    stepKeys: ["document-cadrage-pdf", "termine"],
  },
];

function useGuideProgress(activeStep) {
  return useMemo(() => {
    const stepIndex = Math.max(0, STEPS.findIndex((s) => s.key === activeStep));
    const currentStep = STEPS[stepIndex] ?? STEPS[0];
    const totalSteps = STEPS.length;
    const percent = Math.min(100, Math.round(((stepIndex + 1) / totalSteps) * 100));

    let phaseIndex = 0;
    let subIndex = 0;
    let subTotal = 1;

    for (let i = 0; i < GUIDE_PHASES.length; i++) {
      const phase = GUIDE_PHASES[i];
      const idx = phase.stepKeys.indexOf(activeStep);
      if (idx >= 0) {
        phaseIndex = i;
        subIndex = idx;
        subTotal = phase.stepKeys.length;
        break;
      }
    }

    const currentPhase = GUIDE_PHASES[phaseIndex];
    const phases = GUIDE_PHASES.map((phase, i) => {
      const lastKey = phase.stepKeys[phase.stepKeys.length - 1];
      const lastIdx = STEPS.findIndex((s) => s.key === lastKey);
      let status = "upcoming";
      if (stepIndex > lastIdx) status = "done";
      else if (i === phaseIndex) status = "active";
      return { ...phase, status };
    });

    return {
      stepIndex,
      totalSteps,
      percent,
      currentStep,
      currentPhase,
      phaseIndex,
      subIndex,
      subTotal,
      phases,
    };
  }, [activeStep]);
}

function CadrageGuideProgress({ activeStep }) {
  const {
    stepIndex,
    totalSteps,
    percent,
    currentStep,
    currentPhase,
    subIndex,
    subTotal,
    phases,
  } = useGuideProgress(activeStep);

  return (
    <nav className="cg-progress" aria-label={CNC_PP_NEW_POLICY_GUIDE_PROGRESS_ARIA}>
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
        <div className="cg-progress-bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-labelledby="cg-progress-current-step">
          <div className="cg-progress-bar-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <ol className="cg-phase-stepper">
        {phases.map((phase, i) => {
          const isLast = i === phases.length - 1;
          return (
            <li
              key={phase.id}
              className={`cg-phase-step cg-phase-step--${phase.status}${isLast ? " cg-phase-step--last" : ""}`}
              aria-current={phase.status === "active" ? "step" : undefined}
            >
              <div className="cg-phase-step-inner">
                <span className="cg-phase-dot" aria-hidden>
                  {phase.status === "done" ? <Check size={12} strokeWidth={3} /> : i + 1}
                </span>
                <span className="cg-phase-label">{phase.shortLabel}</span>
              </div>
              {!isLast ? <span className="cg-phase-connector" aria-hidden /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function CadrageGuideShell({
  activeStep,
  title,
  subtitle,
  children,
  footer,
  onBack,
  backLabel = "Retour à la phase 1",
  contentWidth = "default",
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
    navigate(CADRAGE_GUIDE_PHASE1_HOME);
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
        .cg-progress-summary { margin-bottom: 20px; }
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
          list-style: none;
          margin: 0;
          padding: 0;
          display: flex;
          align-items: flex-start;
          gap: 0;
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: thin;
          padding-bottom: 2px;
        }
        .cg-phase-step {
          flex: 1 1 0;
          min-width: 56px;
          display: flex;
          align-items: flex-start;
          position: relative;
        }
        .cg-phase-step--last { flex: 0 0 auto; min-width: auto; }
        .cg-phase-step-inner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          width: 100%;
          z-index: 1;
        }
        .cg-phase-dot {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          border: 2px solid #cbd5e1;
          background: #fff;
          color: #94a3b8;
          transition: all 0.2s ease;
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
          font-size: 10px;
          font-weight: 600;
          color: #94a3b8;
          text-align: center;
          line-height: 1.2;
          max-width: 72px;
        }
        .cg-phase-step--done .cg-phase-label { color: #15803d; }
        .cg-phase-step--active .cg-phase-label { color: #00402f; font-weight: 700; }
        .cg-phase-connector {
          flex: 1;
          height: 2px;
          background: #e2e8f0;
          margin-top: 14px;
          min-width: 8px;
        }
        .cg-phase-step--done .cg-phase-connector { background: #86efac; }
        .cg-phase-step--active .cg-phase-connector { background: linear-gradient(90deg, #16a34a 0%, #e2e8f0 100%); }

        @media (max-width: 720px) {
          .cg-progress { padding: 16px; }
          .cg-phase-label { font-size: 9px; max-width: 52px; }
          .cg-phase-dot { width: 24px; height: 24px; font-size: 10px; }
        }

        @media (max-width: 1024px) {
          .cg-page {
            margin: 0 !important;
            padding: 20px 16px max(120px, calc(96px + env(safe-area-inset-bottom))) !important;
            min-width: 0;
            overflow-x: clip;
          }

          .cg-footer {
            left: 0 !important;
            right: 0 !important;
            padding: 16px max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
          }
        }

        @media (max-width: 640px) {
          .cg-page {
            padding-bottom: max(200px, calc(168px + env(safe-area-inset-bottom))) !important;
            scroll-padding-bottom: max(200px, calc(168px + env(safe-area-inset-bottom)));
          }

          .cg-footer {
            flex-direction: column;
            align-items: stretch;
            gap: 10px;
          }

          .cg-footer .cg-btn {
            width: 100%;
            justify-content: center;
            white-space: normal;
            text-align: center;
            line-height: 1.35;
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
          <span className="cg-badge">{cncppNewPolicyGuideBadge(1)}</span>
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
        <CadrageGuideProgress activeStep={activeStep} />
        {children}
      </div>

      {footer ? <footer className="cg-footer">{footer}</footer> : null}
    </div>
  );
}
