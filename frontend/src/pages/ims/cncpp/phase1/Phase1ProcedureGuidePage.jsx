import React from "react";
import {
  ArrowLeft, ArrowRight, BookOpen, Target, Network, Users, FileSearch,
  AlertTriangle, FileCheck, CheckCircle2
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../ims/AuthContext";
import { canCreateCncppSubmission } from "../../../../ims/access";
import { CNC_PP_NEW_POLICY_GUIDE_LABEL } from "../_shared/guide/newPolicyGuideLabels";

const PHASE_SECTIONS = [
  {
    id: "1.1",
    title: "Définition du périmètre de la politique publique",
    steps: [
      { id: "1.1.1", label: "Problématiques, enjeux et objectifs", route: "/ims/cncpp/phase1/problematiques", icon: Target },
      { id: "1.1.2", label: "Cartographie des interdépendances", route: "/ims/cncpp/phase1/interdependances", icon: Network },
      { id: "1.1.3", label: "Cartographie des parties prenantes", route: "/ims/cncpp/phase1/parties-prenantes", icon: Users },
      { id: "1.1.4", label: "Évaluations existantes", route: null, icon: FileSearch },
      { id: "1.1.5", label: "Évaluation des risques", route: "/ims/cncpp/phase1/risques", icon: AlertTriangle },
    ],
  },
  {
    id: "1.2",
    title: "Identification de la gouvernance d'élaboration",
    steps: [
      { id: "1.2.1", label: "Cadre de gouvernance", route: null, icon: Network },
    ],
  },
  {
    id: "1.3",
    title: "Formalisation de la note de cadrage",
    steps: [
      { id: "1.3.1", label: "Atelier de concertation", route: null, icon: Users },
      { id: "1.3.2", label: "Note de cadrage", route: "/ims/cncpp/phase1/validation", icon: FileCheck },
    ],
  },
];

export default function Phase1ProcedureGuidePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canWrite = canCreateCncppSubmission(user);

  return (
    <div className="p1-guide-page">
      <style>{`
        .p1-guide-page {
          margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
          padding: 32px 40px;
          background: #ffffff;
          min-height: calc(100vh - 64px);
          font-family: 'Inter', system-ui, sans-serif;
        }
        .p1-guide-header {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 36px;
        }
        .p1-guide-icon {
          width: 80px;
          height: 80px;
          background: #eaf4eb;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .p1-guide-title {
          font-size: 26px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 8px;
        }
        .p1-guide-subtitle {
          font-size: 14px;
          color: #475569;
          line-height: 1.5;
          margin: 0;
          max-width: 720px;
        }
        .p1-guide-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 6px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          margin-left: auto;
        }
        .p1-guide-back:hover { background: #f8fafc; }
        .p1-guide-section {
          margin-bottom: 32px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
        }
        .p1-guide-section-head {
          background: #f8fafc;
          padding: 14px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          border-bottom: 1px solid #e2e8f0;
        }
        .p1-guide-section-badge {
          background: #00402f;
          color: #ffffff;
          font-size: 12px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 12px;
        }
        .p1-guide-section-title {
          font-size: 15px;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
        }
        .p1-guide-step {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 14px 20px;
          border-bottom: 1px solid #f1f5f9;
        }
        .p1-guide-step:last-child { border-bottom: none; }
        .p1-guide-step-id {
          font-size: 11px;
          font-weight: 700;
          color: #00402f;
          background: #eaf4eb;
          padding: 4px 8px;
          border-radius: 6px;
          min-width: 44px;
          text-align: center;
        }
        .p1-guide-step-icon {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #eaf4eb;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .p1-guide-step-label {
          flex: 1;
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
        }
        .p1-guide-step-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          background: #00402f;
          color: #ffffff;
        }
        .p1-guide-step-btn:hover { background: #064e3b; }
        .p1-guide-step-btn:disabled {
          background: #e2e8f0;
          color: #94a3b8;
          cursor: default;
        }
        .p1-guide-step-soon {
          font-size: 12px;
          color: #94a3b8;
          font-weight: 500;
        }
      `}</style>

      <div className="p1-guide-header">
        <div className="p1-guide-icon">
          <BookOpen size={36} strokeWidth={2} color="#00402f" />
        </div>
        <div style={{ flex: 1 }}>
          <h1 className="p1-guide-title">{CNC_PP_NEW_POLICY_GUIDE_LABEL}</h1>
          <p className="p1-guide-subtitle">
            Parcourez les étapes dans l&apos;ordre recommandé : définition du périmètre (1.1), identification de la gouvernance d&apos;élaboration (1.2) et formalisation de la note de cadrage (1.3).
          </p>
        </div>
        <button type="button" className="p1-guide-back" onClick={() => navigate("/ims/cncpp/phase1")}>
          <ArrowLeft size={16} />
          Retour au cadrage
        </button>
      </div>

      {PHASE_SECTIONS.map((section) => (
        <section key={section.id} className="p1-guide-section">
          <div className="p1-guide-section-head">
            <span className="p1-guide-section-badge">{section.id}</span>
            <h2 className="p1-guide-section-title">{section.title}</h2>
          </div>
          {section.steps.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.id} className="p1-guide-step">
                <span className="p1-guide-step-id">{s.id}</span>
                <div className="p1-guide-step-icon">
                  <Icon size={18} color="#00402f" strokeWidth={2} />
                </div>
                <span className="p1-guide-step-label">{s.label}</span>
                {s.route && (canWrite || s.id !== "1.1.1") ? (
                  <button type="button" className="p1-guide-step-btn" onClick={() => navigate(s.route)}>
                    Ouvrir
                    <ArrowRight size={14} />
                  </button>
                ) : !s.route ? (
                  <span className="p1-guide-step-soon">À venir</span>
                ) : null}
              </div>
            );
          })}
        </section>
      ))}

      <div style={{ marginTop: 24, display: "flex", justifyContent: "flex-end" }}>
        <button
          type="button"
          className="p1-guide-step-btn"
          style={{ padding: "10px 20px", fontSize: 13 }}
          onClick={() => navigate("/ims/cncpp/phase2")}
        >
          <CheckCircle2 size={16} />
          Passer à la Phase 2
        </button>
      </div>
    </div>
  );
}
