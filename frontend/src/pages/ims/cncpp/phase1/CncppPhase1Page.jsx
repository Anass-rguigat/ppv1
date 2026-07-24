import React, { useState } from "react";
import {
  ArrowLeft, ArrowRight, ClipboardCheck, Clock, CheckCircle2, Info, MoreHorizontal,
  Search, Network, Users, FileCheck, ShieldCheck, Target,
  LayoutGrid, List, RotateCcw, Wrench, AlertTriangle, FileSearch, Link, BookOpen
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../ims/AuthContext";
import { canAccessCncppGuidedTour, canCreateCncppSubmission } from "../../../../ims/access";
import { CNC_PP_NEW_POLICY_GUIDE_LABEL } from "../_shared/guide/newPolicyGuideLabels";

const PROBLEMATIQUES_ENTRY = "/ims/cncpp/phase1/problematiques";

export default function CncppPhase1Page() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canWrite = canCreateCncppSubmission(user);
  const canGuidedTour = canAccessCncppGuidedTour(user);
  const [activeTab, setActiveTab] = useState("1.1");
  const [viewMode, setViewMode] = useState("grid");

  const etapes1_1 = [
    {
      id: "1.1.1",
      icon: <Target size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Délimitation et analyse des problématiques principales et leurs enjeux et précision des objectifs",
      bullets: ["Identification et précision des problématiques principales ainsi que des enjeux associés."],
      actionType: "button",
      actionText: "Préciser objectifs",
      infoType: "check",
      route: PROBLEMATIQUES_ENTRY
    },
    {
      id: "1.1.2",
      icon: <Link size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Cartographie des interdépendances à travers une étude croisée des objectifs des politiques existantes (ou en cours).",
      bullets: ["Étude croisée des objectifs des politiques existantes (ou en cours) pour identifier les liens et impacts."],
      actionType: "button",
      actionText: "Lancer l'analyse",
      infoType: "check",
      route: "/ims/cncpp/phase1/interdependances"
    },
    {
      id: "1.1.3",
      icon: <Users size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Cartographie des parties prenantes en les identifiant, les catégorisant et en définissant leurs rôles et contributions à la politique.",
      bullets: ["Identification, catégorisation des parties prenantes et définition de leurs rôles et contributions."],
      actionType: "button",
      actionText: "Créer la cartographie",
      infoType: "check",
      route: "/ims/cncpp/phase1/parties-prenantes"
    },
    {
      id: "1.1.4",
      icon: <FileSearch size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Identification des évaluations existantes portant sur des politiques publiques et sectorielles similaires et pertinentes, et le cas échéant les évaluations à réaliser.",
      bullets: ["Identification des évaluations existantes et des évaluations à réaliser le cas échéant."],
      actionType: "none",
      infoType: "dots"
    },
    {
      id: "1.1.5",
      icon: <AlertTriangle size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Évaluation des risques et en particulier des contraintes institutionnelles et contextuelles relatives à la politique publique ou sectorielle.",
      bullets: ["Analyse des risques et contraintes institutionnelles et contextuelles liées à la politique."],
      actionType: "button",
      actionText: "Évaluer les risques",
      infoType: "check",
      route: "/ims/cncpp/phase1/risques"
    }
  ];

  const etapes1_2 = [
    {
      id: "1.2.1",
      icon: <Network size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Structuration et mise en place du cadre de gouvernance selon le type de politique..",
      bullets: ["Définition des rôles et organisation des instances de pilotage adaptées au type de politique."],
      actionType: "none",
      infoType: "dots"
    }
  ];

  const etapes1_3 = [
    {
      id: "1.3.1",
      icon: <Users size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Organisation d'un atelier de concertation autour de la décomposition de la problématique et de la définition du dispositif de gouvernance.",
      bullets: ["Atelier collaboratif pour définir les axes stratégiques et le cadre opérationnel."],
      actionType: "none",
      infoType: "dots"
    },
    {
      id: "1.3.2",
      icon: <FileCheck size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Rédaction et validation de la note de cadrage de la politique publique, incluant les objectifs, les acteurs, la gouvernance et les grandes lignes de la politique publique ou sectorielle à développer.",
      bullets: ["Formalisation et approbation du document de référence."],
      actionType: "button",
      actionText: "Valider la note",
      infoType: "check",
      route: "/ims/cncpp/phase1/validation"
    }
  ];

  const currentEtapes = activeTab === "1.1" ? etapes1_1 : activeTab === "1.2" ? etapes1_2 : etapes1_3;

  const handlePrev = () => {
    if (activeTab === "1.3") setActiveTab("1.2");
    if (activeTab === "1.2") setActiveTab("1.1");
  };

  const handleNext = () => {
    if (activeTab === "1.1") setActiveTab("1.2");
    else if (activeTab === "1.2") setActiveTab("1.3");
    else if (activeTab === "1.3") navigate("/ims/cncpp/phase2");
  };

  return (
    <div className="phase1-page">
      <style>{`
        .phase1-page {
          margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
          padding: 32px 40px;
          font-family: 'Inter', system-ui, sans-serif;
          background: #ffffff;
          min-height: calc(100vh - 64px);
        }

        /* HEADER */
        .ph1-header-container {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 40px;
        }

        .ph1-header-icon {
          width: 80px;
          height: 80px;
          background: #eaf4eb;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .ph1-header-content {
          flex: 1;
        }

        .ph1-header-title-row {
          display: flex;
          align-items: center;
          gap: 24px;
          margin-bottom: 8px;
          margin-top: 4px;
        }

        .ph1-title {
          font-size: 26px;
          font-weight: 700;
          color: #00402f;
          margin: 0;
        }

        .ph1-duration {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #00402f;
          background: #ffffff;
          border: 1px solid #00402f;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;
        }

        .ph1-subtitle {
          font-size: 14px;
          color: #475569;
          line-height: 1.5;
          margin: 0;
          max-width: 700px;
        }

        .ph1-back-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 6px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          color: #0f172a;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
        }
        .ph1-back-btn:hover {
          background: #f8fafc;
        }

        .ph1-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
          margin-top: 4px;
        }

        /* TIMELINE */
        .ph1-timeline-wrap {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 44px;
          padding: 0 20px;
        }

        .ph1-timeline {
          display: flex;
          align-items: center;
          flex: 1;
          min-width: 0;
        }

        .ph1-step {
          display: flex;
          align-items: center;
          gap: 12px;
          position: relative;
          cursor: pointer;
        }

        .ph1-step-circle {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 700;
          border: 1px solid #cbd5e1;
          color: #00402f;
          background: #ffffff;
          flex-shrink: 0;
          transition: all 0.2s ease;
        }

        .ph1-step.active .ph1-step-circle {
          background: #00402f;
          border-color: #00402f;
          color: #ffffff;
        }

        .ph1-step:not(.active):hover .ph1-step-circle {
          border-color: #00402f;
          color: #00402f;
          background: #f4fcf7;
          transform: scale(1.08);
          box-shadow: 0 4px 6px -1px rgba(0, 64, 47, 0.1);
        }

        .ph1-step-text {
          font-size: 13px;
          font-weight: 600;
          color: #00402f;
          line-height: 1.4;
          transition: all 0.2s ease;
        }

        .ph1-step:not(.active) .ph1-step-text {
          color: #475569;
        }

        .ph1-step:not(.active):hover .ph1-step-text {
          color: #00402f;
        }

        .ph1-step-underline {
          position: absolute;
          bottom: -12px;
          left: 48px;
          right: 0;
          height: 2px;
          background: #00402f;
        }

        .ph1-step-connector {
          width: 80px;
          height: 2px;
          background: #e2e8f0;
          margin: 0 16px;
        }

        .ph1-guide-compact {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 6px;
          background: #00402f;
          border: 1px solid #00402f;
          color: #ffffff;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
          transition: background 0.2s;
        }

        .ph1-guide-compact:hover {
          background: #064e3b;
          border-color: #064e3b;
        }

        /* SECTION HEADER */
        .ph1-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
        }

        .ph1-section-title {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 8px 0;
        }

        .ph1-section-subtitle {
          font-size: 13px;
          color: #475569;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ph1-section-subtitle::before {
          content: "";
          display: inline-block;
          width: 20px;
          height: 3px;
          background: #00402f;
        }

        .ph1-view-toggles {
          display: flex;
          background: #ffffff;
          border-radius: 8px;
          padding: 2px;
          border: 1px solid #e2e8f0;
        }

        .ph1-view-btn {
          width: 32px;
          height: 32px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #94a3b8;
          background: transparent;
          border: none;
          cursor: pointer;
        }

        .ph1-view-btn.active {
          background: #00402f;
          color: #ffffff;
        }

        /* CARDS GRID (Dynamic scaling based on count) */
        .ph1-cards-grid:not(.list-view) {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 40px;
          justify-content: flex-start;
        }

        .ph1-cards-grid:not(.list-view) .ph1-card {
          /* Default: Max 5 cards per row, maintain size if fewer */
          flex: 0 0 calc((100% - (4 * 16px)) / 5);
          min-width: 0;
        }

        .ph1-cards-grid.grid-6:not(.list-view) .ph1-card {
          /* When 6+ cards, use 6-column width */
          flex: 0 0 calc((100% - (5 * 16px)) / 6);
        }

        /* LIST VIEW overrides */
        .ph1-cards-grid.list-view {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .ph1-cards-grid.list-view .ph1-card {
          flex-direction: row;
          align-items: center;
          padding: 16px 24px;
        }

        .ph1-cards-grid.list-view .ph1-card-top {
          margin-bottom: 0;
          margin-right: 16px;
        }
        .ph1-cards-grid.list-view .ph1-card-icon-right {
          display: none;
        }

        .ph1-cards-grid.list-view .ph1-card-center-icon {
          margin-bottom: 0;
          margin-right: 20px;
        }
        .ph1-cards-grid.list-view .ph1-card-center-icon .icon-bg {
          width: 48px;
          height: 48px;
        }

        .ph1-cards-grid.list-view .ph1-card-title {
          min-height: auto;
          text-align: left;
          margin: 0;
          flex: 1;
          font-size: 13px;
        }

        .ph1-cards-grid.list-view .ph1-card-bullets {
          margin: 0 24px;
          flex: 2;
        }

        .ph1-cards-grid.list-view .ph1-card-action-moment,
        .ph1-cards-grid.list-view .ph1-card-action-btn {
          width: 200px;
          flex-shrink: 0;
        }

        .ph1-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02);
        }

        .ph1-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .ph1-card-number {
          background: #00402f;
          color: #ffffff;
          font-size: 10px; /* slightly smaller for 3 digits */
          font-weight: 700;
          width: 32px; /* increased to fit 1.1.1 */
          height: 24px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ph1-card-icon-right {
          color: #94a3b8;
        }

        .ph1-card-center-icon {
          display: flex;
          justify-content: center;
          margin-bottom: 16px;
        }

        .ph1-card-center-icon .icon-bg {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: #eaf4eb;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ph1-card-title {
          font-size: 12px;
          font-weight: 700;
          color: #0f172a;
          text-align: center;
          margin: 0 0 16px 0;
          line-height: 1.4;
          min-height: 70px;
        }

        .ph1-card-bullets {
          padding-left: 12px;
          margin: 0 0 20px 0;
          font-size: 11px;
          color: #475569;
          line-height: 1.5;
          flex: 1;
        }

        .ph1-card-bullets li {
          margin-bottom: 6px;
        }
        .ph1-card-bullets li::marker {
          color: #64748b;
        }

        .ph1-card-action-moment {
          background: #fef9c3;
          color: #854d0e;
          font-size: 11px;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px;
          border-radius: 6px;
          text-align: center;
        }

        .ph1-card-action-btn {
          background: #00402f;
          color: #ffffff;
          font-size: 11px;
          font-weight: 600;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 10px;
          border-radius: 6px;
          border: none;
          cursor: pointer;
          transition: background 0.2s;
          line-height: 1.35;
          text-align: center;
        }
        .ph1-card-action-btn:hover {
          background: #064e3b;
        }

        /* LEGEND & NOTES */
        .ph1-legend {
          display: flex;
          align-items: center;
          gap: 24px;
          background: #f8fafc;
          padding: 12px 20px;
          border-radius: 8px;
          margin-bottom: 12px;
          font-size: 12px;
          color: #475569;
        }

        .ph1-legend-title {
          font-weight: 700;
          color: #0f172a;
        }

        .ph1-legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ph1-legend-moment-box {
          width: 20px;
          height: 14px;
          background: #fef9c3;
          border-radius: 3px;
        }

        .ph1-notes {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          padding: 16px 20px;
          border-radius: 8px;
        }

        .ph1-notes-icon {
          background: #00402f;
          color: #ffffff;
          border-radius: 50%;
          width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          margin-top: 1px;
        }

        .ph1-notes-text {
          font-size: 12px;
          color: #475569;
          line-height: 1.6;
          margin: 0;
        }
        .ph1-notes-text strong {
          color: #0f172a;
        }

        /* BOTTOM NAVIGATION */
        .ph1-bottom-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
          border-top: 1px solid #e2e8f0;
          padding-top: 24px;
        }

        .ph1-nav-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .ph1-nav-btn.prev {
          background: #ffffff;
          border: 1px solid #cbd5e1;
          color: #475569;
        }
        .ph1-nav-btn.prev:hover:not(:disabled) {
          background: #f8fafc;
          color: #0f172a;
        }
        .ph1-nav-btn.prev:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          visibility: hidden; /* Hide the button if there's no prev step */
        }

        .ph1-nav-btn.next {
          background: #00402f;
          border: 1px solid #00402f;
          color: #ffffff;
          margin-left: auto; /* Push to right if prev is hidden */
        }
        .ph1-nav-btn.next:hover {
          background: #064e3b;
          border-color: #064e3b;
        }

        @media (max-width: 1200px) {
          .ph1-cards-grid:not(.list-view) .ph1-card {
            flex: 0 0 calc((100% - (2 * 16px)) / 3) !important;
          }
        }
        @media (max-width: 900px) {
          .ph1-cards-grid:not(.list-view) .ph1-card {
            flex: 0 0 100% !important;
          }
          .ph1-timeline-wrap {
            flex-direction: column;
            align-items: stretch;
            gap: 16px;
          }
          .ph1-timeline {
            flex-wrap: wrap;
            gap: 16px;
          }
          .ph1-step-connector {
            display: none;
          }
          .ph1-header-actions {
            flex-wrap: wrap;
            justify-content: flex-end;
          }
        }
      `}</style>

      {/* HEADER */}
      <div className="ph1-header-container">
        <div className="ph1-header-icon">
          <ClipboardCheck size={40} strokeWidth={2} color="#15803d" />
        </div>
        <div className="ph1-header-content">
          <div className="ph1-header-title-row">
            <h1 className="ph1-title">Phase 1 : Cadrage</h1>
            <div className="ph1-duration">
              <Clock size={14} strokeWidth={2.5} />
              Durée totale de la phase : 1 à 2 mois
            </div>
          </div>
          <p className="ph1-subtitle">
            Cette phase vise à poser les bases de la politique publique : comprendre le problème, identifier les acteurs, analyser les interdépendances et définir une gouvernance claire.
          </p>
        </div>
        <div className="ph1-header-actions">
          <button type="button" className="ph1-back-btn" onClick={() => navigate("/ims/cncpp")}>
            <ArrowLeft size={16} strokeWidth={2} />
            Retour aux phases
          </button>
          {canGuidedTour ? (
            <button
              type="button"
              className="ph1-guide-compact"
              title={CNC_PP_NEW_POLICY_GUIDE_LABEL}
              onClick={() => {
                try {
                  sessionStorage.removeItem("ims.phase1.cadrageGuideDraft");
                } catch {
                  /* ignore */
                }
                navigate("/ims/cncpp/phase1/cadrage-guide");
              }}
            >
              <BookOpen size={16} strokeWidth={2.5} />
              {CNC_PP_NEW_POLICY_GUIDE_LABEL}
            </button>
          ) : null}
        </div>
      </div>

      {/* TIMELINE */}
      <div className="ph1-timeline-wrap">
        <div className="ph1-timeline">
          <div className={`ph1-step ${activeTab === "1.1" ? "active" : ""}`} onClick={() => setActiveTab("1.1")}>
            <div className="ph1-step-circle">1.1</div>
            <div className="ph1-step-text">
              Définition du périmètre de la<br />politique publique
            </div>
            {activeTab === "1.1" && <div className="ph1-step-underline" />}
          </div>

          <div className="ph1-step-connector" />

          <div className={`ph1-step ${activeTab === "1.2" ? "active" : ""}`} onClick={() => setActiveTab("1.2")}>
            <div className="ph1-step-circle">1.2</div>
            <div className="ph1-step-text">
              Identification de la<br />gouvernance d&apos;élaboration
            </div>
            {activeTab === "1.2" && <div className="ph1-step-underline" />}
          </div>

          <div className="ph1-step-connector" />

          <div className={`ph1-step ${activeTab === "1.3" ? "active" : ""}`} onClick={() => setActiveTab("1.3")}>
            <div className="ph1-step-circle">1.3</div>
            <div className="ph1-step-text">
              Formalisation de la note de<br />cadrage
            </div>
            {activeTab === "1.3" && <div className="ph1-step-underline" />}
          </div>
        </div>
      </div>

      {/* SECTION HEADER */}
      <div className="ph1-section-header">
        <div>
          <h2 className="ph1-section-title">Étapes du cadrage</h2>
          <p className="ph1-section-subtitle">
            Réalisez les activités ci-dessous dans l'ordre proposé. Les étapes sont interdépendantes.
          </p>
        </div>
        <div className="ph1-view-toggles">
          <button
            className={`ph1-view-btn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
          >
            <LayoutGrid size={18} strokeWidth={2.5} />
          </button>
          <button
            className={`ph1-view-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            <List size={18} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      {/* CARDS GRID */}
      <div className={`ph1-cards-grid ${viewMode === 'list' ? 'list-view' : ''} ${currentEtapes.length >= 6 ? 'grid-6' : 'grid-5'}`}>
        {currentEtapes.map((etape, idx) => (
          <div className="ph1-card" key={idx}>
            <div className="ph1-card-top">
              <span className="ph1-card-number">{etape.id}</span>
              <span className="ph1-card-icon-right">
                {etape.infoType === 'check' && (
                  <CheckCircle2 size={18} strokeWidth={2.5} color="#00402f" />
                )}
              </span>
            </div>

            <div className="ph1-card-center-icon">
              <div className="icon-bg">
                {etape.icon}
              </div>
            </div>

            <h3 className="ph1-card-title">{etape.title}</h3>

            <ul className="ph1-card-bullets">
              {etape.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>

            {etape.actionType === "button" &&
            (canWrite || etape.route !== PROBLEMATIQUES_ENTRY) ? (
              <button
                className="ph1-card-action-btn"
                onClick={() => etape.route && navigate(etape.route)}
              >
                {etape.actionText}
                <ArrowRightIcon size={14} strokeWidth={2.5} />
              </button>
            ) : null}
          </div>
        ))}
      </div>

      {/* BOTTOM NAVIGATION */}
      <div className="ph1-bottom-nav">
        <button
          className="ph1-nav-btn prev"
          onClick={handlePrev}
          disabled={activeTab === "1.1"}
        >
          <ArrowLeft size={16} strokeWidth={2.5} />
          Étape précédente
        </button>

        <button
          className="ph1-nav-btn next"
          onClick={handleNext}
        >
          {activeTab === "1.3" ? "Passer à la Phase 2" : "Étape suivante"}
          <ArrowRight size={16} strokeWidth={2.5} />
        </button>
      </div>

      <div className="ph1-notes">
        <div className="ph1-notes-icon">
          <span style={{ fontWeight: 'bold', fontSize: '12px' }}>i</span>
        </div>
        <p className="ph1-notes-text">
          <strong>Notes : 1.</strong> Le contenu présenté ici reflète les connaissances actuelles sur le contexte marocain - les discussions et les entretiens avec les parties prenantes/experts au cours de l'élaboration de la politique du paysage peuvent révéler des détails supplémentaires permettant d'affiner la politique.
        </p>
      </div>

    </div>
  );
}

// Helper arrow right icon
function ArrowRightIcon({ size, strokeWidth }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="12 5 19 12 12 19"></polyline>
    </svg>
  );
}

