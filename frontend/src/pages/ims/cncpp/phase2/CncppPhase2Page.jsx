import React, { useState } from "react";
import {
  ArrowLeft, ArrowRight, BookOpen, ClipboardCheck, Clock, CheckCircle2,
  Search, MapPin, FileText, ShieldCheck, Target, BarChart3,
  GitBranch, Scale, Network, FileCheck, LayoutGrid, List
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../ims/AuthContext";
import { canAccessCncppGuidedTour } from "../../../../ims/access";
import { CNC_PP_NEW_POLICY_GUIDE_LABEL } from "../_shared/guide/newPolicyGuideLabels";

export default function CncppPhase2Page() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canGuidedTour = canAccessCncppGuidedTour(user);
  const [activeTab, setActiveTab] = useState("2.1");
  const [viewMode, setViewMode] = useState("grid");

  const etapes2_1 = [
    {
      id: "2.1.1",
      icon: <Search size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Réalisation d'un diagnostic approfondi du secteur / domaine faisant l'objet de la politique",
      bullets: ["Analyse approfondie du secteur ou du domaine concerné par la politique publique ou sectorielle."],
      actionType: "none",
      infoType: "dots"
    },
    {
      id: "2.1.2",
      icon: <MapPin size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Complétion du diagnostic approfondi par un diagnostic territorial, le cas échéant, en collaboration avec l'appui des Comités Régionaux de Coordination",
      bullets: ["Diagnostic territorial complémentaire réalisé avec l'appui des Comités Régionaux de Coordination, le cas échéant."],
      actionType: "none",
      infoType: "dots"
    },
    {
      id: "2.1.3",
      icon: <FileText size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Formalisation des enseignements clés dans la section dédiée au sein du document de projet de politique publique ou sectorielle conformément à la maquette",
      bullets: ["Intégration des enseignements du diagnostic dans le document de projet selon la maquette standard."],
      actionType: "none",
      infoType: "dots"
    },
    {
      id: "2.1.4",
      icon: <ShieldCheck size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Validation de la partie diagnostic du projet de politique publique ou sectorielle par le comité de pilotage",
      bullets: ["Validation formelle de la partie diagnostic par le comité de pilotage."],
      actionType: "none",
      infoType: "dots"
    }
  ];

  const etapes2_2 = [
    {
      id: "2.2.1",
      icon: <Target size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Définition de la vision et des axes stratégiques en cohérence avec les orientations de l'Etat",
      bullets: ["Élaboration de la vision et des axes stratégiques alignés sur les orientations nationales."],
      actionType: "none",
      infoType: "dots"
    },
    {
      id: "2.2.2",
      icon: <BarChart3 size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Définition des objectifs et indicateurs associés en cohérence avec les recommandations de la LOF",
      bullets: ["Définition des objectifs et indicateurs conformes aux recommandations de la LOF."],
      actionType: "none",
      infoType: "dots"
    },
    {
      id: "2.2.3",
      icon: <GitBranch size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Définition des options alternatives - mesures ou interventions alternatives de la politique",
      bullets: ["Identification et description des mesures ou interventions alternatives possibles."],
      actionType: "none",
      infoType: "dots"
    },
    {
      id: "2.2.4",
      icon: <Scale size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Réalisation d’une évaluation ex ante poura nalyser et prioriser les interventions de manière rigoureuse sur base des outputs",
      bullets: ["Analyse et priorisation rigoureuse des interventions sur la base des livrables produits en amont."],
      actionType: "button",
      actionText: "Lancer l'évaluation",
      infoType: "check",
      route: "/ims/cncpp/phase2/evaluation-ex-ante"
    },
    {
      id: "2.2.5",
      icon: <Network size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Formalisation de la théorie du changement de la politique publique (surtout pour les politiques sociales)",
      bullets: ["Modélisation de la chaîne de résultats et des hypothèses de changement de la politique."],
      actionType: "none",
      infoType: "dots"
    },
    {
      id: "2.2.6",
      icon: <CheckCircle2 size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Choix et validation des interventions de la politique et élaboration du cadre de résultat ainsi que d'une estimation budgétaire préliminaire",
      bullets: ["Sélection des interventions, cadre de résultats et estimation budgétaire préliminaire."],
      actionType: "none",
      infoType: "dots"
    }
  ];

  const etapes2_3 = [
    {
      id: "2.3.1",
      icon: <FileCheck size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Formalisation du projet de politique publique ou sectorielle selon la maquette standard",
      bullets: ["Rédaction du projet de politique publique ou sectorielle conformément à la maquette standard."],
      actionType: "button",
      actionText: "Formaliser le projet",
      infoType: "check",
      route: "/ims/cncpp/phase2/formalisation"
    }
  ];

  const tabMeta = {
    "2.1": {
      sectionTitle: "État des lieux et diagnostic",
      sectionSubtitle: "Réalisez le diagnostic sectoriel et territorial, formalisez les enseignements et obtenez la validation du comité de pilotage."
    },
    "2.2": {
      sectionTitle: "Conception de la vision et des interventions",
      sectionSubtitle: "Définissez la vision, les objectifs, les options alternatives et priorisez les interventions de manière rigoureuse."
    },
    "2.3": {
      sectionTitle: "Formalisation de la politique",
      sectionSubtitle: "Formalisez le projet de politique publique ou sectorielle selon la maquette standard."
    }
  };

  const currentEtapes =
    activeTab === "2.1" ? etapes2_1 : activeTab === "2.2" ? etapes2_2 : etapes2_3;

  const handlePrev = () => {
    if (activeTab === "2.3") setActiveTab("2.2");
    if (activeTab === "2.2") setActiveTab("2.1");
  };

  const handleNext = () => {
    if (activeTab === "2.1") setActiveTab("2.2");
    else if (activeTab === "2.2") setActiveTab("2.3");
    else if (activeTab === "2.3") navigate("/ims/cncpp/phase3");
  };

  return (
    <div className="phase2-page">
      <style>{`
        .phase2-page {
          margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
          padding: 32px 40px;
          font-family: 'Inter', system-ui, sans-serif;
          background: #ffffff;
          min-height: calc(100vh - 64px);
        }

        .ph2-header-container {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 40px;
        }

        .ph2-header-icon {
          width: 80px;
          height: 80px;
          background: #eaf4eb;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .ph2-header-content { flex: 1; }

        .ph2-title {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px 16px;
          font-size: 26px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 8px;
          margin-top: 4px;
          line-height: 1.25;
          max-width: 100%;
        }

        .ph2-title-text {
          white-space: nowrap;
        }

        .ph2-duration {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #00402f;
          background: #ffffff;
          border: 1px solid #00402f;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 13px;
          font-weight: 600;
          line-height: 1.3;
          white-space: nowrap;
          flex-shrink: 0;
        }

        @media (max-width: 640px) {
          .ph2-title-text { white-space: normal; }
          .ph2-title { font-size: 22px; }
          .ph2-duration { font-size: 12px; padding: 4px 10px; }
        }

        .ph2-subtitle {
          font-size: 14px;
          color: #475569;
          line-height: 1.5;
          margin: 0;
          max-width: 700px;
        }

        .ph2-back-btn {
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
        .ph2-back-btn:hover { background: #f8fafc; }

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

        .ph2-header-actions {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
          margin-top: 4px;
        }

        .ph2-timeline-wrap {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          margin-bottom: 44px;
          padding: 0 20px;
        }

        .ph2-timeline {
          display: flex;
          align-items: center;
          flex: 1;
          min-width: 0;
        }

        .ph2-step {
          display: flex;
          align-items: center;
          gap: 12px;
          position: relative;
          cursor: pointer;
        }

        .ph2-step-circle {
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

        .ph2-step.active .ph2-step-circle {
          background: #00402f;
          border-color: #00402f;
          color: #ffffff;
        }

        .ph2-step:not(.active):hover .ph2-step-circle {
          border-color: #00402f;
          color: #00402f;
          background: #f4fcf7;
          transform: scale(1.08);
          box-shadow: 0 4px 6px -1px rgba(0, 64, 47, 0.1);
        }

        .ph2-step-text {
          font-size: 13px;
          font-weight: 600;
          color: #00402f;
          line-height: 1.4;
          transition: all 0.2s ease;
        }

        .ph2-step:not(.active) .ph2-step-text { color: #475569; }
        .ph2-step:not(.active):hover .ph2-step-text { color: #00402f; }

        .ph2-step-underline {
          position: absolute;
          bottom: -12px;
          left: 48px;
          right: 0;
          height: 2px;
          background: #00402f;
        }

        .ph2-step-connector {
          width: 80px;
          height: 2px;
          background: #e2e8f0;
          margin: 0 16px;
        }

        .ph2-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 24px;
        }

        .ph2-section-title {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 8px 0;
        }

        .ph2-section-subtitle {
          font-size: 13px;
          color: #475569;
          margin: 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .ph2-section-subtitle::before {
          content: "";
          display: inline-block;
          width: 20px;
          height: 3px;
          background: #00402f;
        }

        .ph2-view-toggles {
          display: flex;
          background: #ffffff;
          border-radius: 8px;
          padding: 2px;
          border: 1px solid #e2e8f0;
        }

        .ph2-view-btn {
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

        .ph2-view-btn.active {
          background: #00402f;
          color: #ffffff;
        }

        .ph2-cards-grid:not(.list-view) {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          margin-bottom: 40px;
          justify-content: flex-start;
        }

        .ph2-cards-grid:not(.list-view) .ph2-card {
          flex: 0 0 calc((100% - (4 * 16px)) / 5);
          min-width: 0;
        }

        .ph2-cards-grid.grid-6:not(.list-view) .ph2-card {
          flex: 0 0 calc((100% - (5 * 16px)) / 6);
        }

        .ph2-cards-grid.list-view {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .ph2-cards-grid.list-view .ph2-card {
          flex-direction: row;
          align-items: center;
          padding: 16px 24px;
        }

        .ph2-cards-grid.list-view .ph2-card-top {
          margin-bottom: 0;
          margin-right: 16px;
        }
        .ph2-cards-grid.list-view .ph2-card-icon-right { display: none; }

        .ph2-cards-grid.list-view .ph2-card-center-icon {
          margin-bottom: 0;
          margin-right: 20px;
        }
        .ph2-cards-grid.list-view .ph2-card-center-icon .icon-bg {
          width: 48px;
          height: 48px;
        }

        .ph2-cards-grid.list-view .ph2-card-title {
          min-height: auto;
          text-align: left;
          margin: 0;
          flex: 1;
          font-size: 13px;
        }

        .ph2-cards-grid.list-view .ph2-card-bullets {
          margin: 0 24px;
          flex: 2;
        }

        .ph2-cards-grid.list-view .ph2-card-action-btn {
          width: 200px;
          flex-shrink: 0;
        }

        .ph2-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02);
        }

        .ph2-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .ph2-card-number {
          background: #00402f;
          color: #ffffff;
          font-size: 10px;
          font-weight: 700;
          min-width: 32px;
          height: 24px;
          padding: 0 6px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ph2-card-icon-right { color: #94a3b8; }

        .ph2-card-center-icon {
          display: flex;
          justify-content: center;
          margin-bottom: 16px;
        }

        .ph2-card-center-icon .icon-bg {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: #eaf4eb;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .ph2-card-title {
          font-size: 12px;
          font-weight: 700;
          color: #0f172a;
          text-align: center;
          margin: 0 0 16px 0;
          line-height: 1.4;
          min-height: 70px;
        }

        .ph2-card-bullets {
          padding-left: 12px;
          margin: 0 0 20px 0;
          font-size: 11px;
          color: #475569;
          line-height: 1.5;
          flex: 1;
        }

        .ph2-card-bullets li { margin-bottom: 6px; }
        .ph2-card-bullets li::marker { color: #64748b; }

        .ph2-card-action-btn {
          background: #00402f;
          color: #ffffff;
          font-size: 11px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 12px;
          border-radius: 6px;
          border: none;
          cursor: pointer;
          transition: background 0.2s;
          line-height: 1;
          white-space: nowrap;
          align-self: center;
          width: max-content;
          max-width: 100%;
        }
        .ph2-card-action-btn:hover { background: #064e3b; }

        .ph2-notes {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          padding: 16px 20px;
          border-radius: 8px;
          margin-bottom: 40px;
        }

        .ph2-notes-icon {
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

        .ph2-notes-text {
          font-size: 12px;
          color: #475569;
          line-height: 1.6;
          margin: 0;
        }
        .ph2-notes-text strong { color: #0f172a; }

        .ph2-bottom-nav {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 40px;
          border-top: 1px solid #e2e8f0;
          padding-top: 24px;
        }

        .ph2-nav-btn {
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

        .ph2-nav-btn.prev {
          background: #ffffff;
          border: 1px solid #cbd5e1;
          color: #475569;
        }
        .ph2-nav-btn.prev:hover:not(:disabled) {
          background: #f8fafc;
          color: #0f172a;
        }
        .ph2-nav-btn.prev:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          visibility: hidden;
        }

        .ph2-nav-btn.next {
          background: #00402f;
          border: 1px solid #00402f;
          color: #ffffff;
          margin-left: auto;
        }
        .ph2-nav-btn.next:hover {
          background: #064e3b;
          border-color: #064e3b;
        }

        @media (max-width: 1200px) {
          .ph2-cards-grid:not(.list-view) .ph2-card {
            flex: 0 0 calc((100% - (2 * 16px)) / 3) !important;
          }
        }
        @media (max-width: 900px) {
          .ph2-cards-grid:not(.list-view) .ph2-card {
            flex: 0 0 100% !important;
          }
          .ph2-timeline-wrap {
            flex-direction: column;
            align-items: stretch;
            gap: 16px;
          }
          .ph2-timeline {
            flex-wrap: wrap;
            gap: 16px;
          }
          .ph2-step-connector { display: none; }
          .ph2-header-actions {
            flex-wrap: wrap;
            justify-content: flex-end;
          }
        }
      `}</style>

      <div className="ph2-header-container">
        <div className="ph2-header-icon">
          <ClipboardCheck size={40} strokeWidth={2} color="#15803d" />
        </div>
        <div className="ph2-header-content">
          <h1 className="ph2-title">
            <span className="ph2-title-text">Phase 2 : Élaboration</span>
            <span className="ph2-duration">
              <Clock size={14} strokeWidth={2.5} aria-hidden />
              Durée totale de la phase : 2 à 4 mois
            </span>
          </h1>
          <p className="ph2-subtitle">
            Élaboration de la PPS qui inclut de manière méthodique les territoires, s&apos;appuie sur la modélisation, établit des indicateurs clairs et dont la présentation est standardisée sous la forme de policy note.
          </p>
        </div>
        <div className="ph2-header-actions">
          <button type="button" className="ph2-back-btn" onClick={() => navigate("/ims/cncpp")}>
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
                  sessionStorage.removeItem("ims.phase2.elaborationGuideDraft");
                } catch {
                  /* ignore */
                }
                navigate("/ims/cncpp/phase2/elaboration-guide");
              }}
            >
              <BookOpen size={16} strokeWidth={2.5} />
              {CNC_PP_NEW_POLICY_GUIDE_LABEL}
            </button>
          ) : null}
        </div>
      </div>

      <div className="ph2-timeline-wrap">
        <div className="ph2-timeline">
          <div className={`ph2-step ${activeTab === "2.1" ? "active" : ""}`} onClick={() => setActiveTab("2.1")}>
            <div className="ph2-step-circle">2.1</div>
            <div className="ph2-step-text">
              État des lieux et<br />diagnostic
            </div>
            {activeTab === "2.1" && <div className="ph2-step-underline" />}
          </div>

          <div className="ph2-step-connector" />

          <div className={`ph2-step ${activeTab === "2.2" ? "active" : ""}`} onClick={() => setActiveTab("2.2")}>
            <div className="ph2-step-circle">2.2</div>
            <div className="ph2-step-text">
              Conception de la vision et<br />des interventions
            </div>
            {activeTab === "2.2" && <div className="ph2-step-underline" />}
          </div>

          <div className="ph2-step-connector" />

          <div className={`ph2-step ${activeTab === "2.3" ? "active" : ""}`} onClick={() => setActiveTab("2.3")}>
            <div className="ph2-step-circle">2.3</div>
            <div className="ph2-step-text">
              Formalisation de la<br />politique
            </div>
            {activeTab === "2.3" && <div className="ph2-step-underline" />}
          </div>
        </div>
      </div>

      <div className="ph2-section-header">
        <div>
          <h2 className="ph2-section-title">{tabMeta[activeTab].sectionTitle}</h2>
          <p className="ph2-section-subtitle">{tabMeta[activeTab].sectionSubtitle}</p>
        </div>
        <div className="ph2-view-toggles">
          <button
            type="button"
            className={`ph2-view-btn ${viewMode === "grid" ? "active" : ""}`}
            onClick={() => setViewMode("grid")}
            aria-label="Vue grille"
          >
            <LayoutGrid size={18} strokeWidth={2.5} />
          </button>
          <button
            type="button"
            className={`ph2-view-btn ${viewMode === "list" ? "active" : ""}`}
            onClick={() => setViewMode("list")}
            aria-label="Vue liste"
          >
            <List size={18} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <div className={`ph2-cards-grid ${viewMode === "list" ? "list-view" : ""} ${currentEtapes.length >= 6 ? "grid-6" : "grid-5"}`}>
        {currentEtapes.map((etape) => (
          <div className="ph2-card" key={etape.id}>
            <div className="ph2-card-top">
              <span className="ph2-card-number">{etape.id}</span>
              <span className="ph2-card-icon-right">
                {etape.infoType === "check" && (
                  <CheckCircle2 size={18} strokeWidth={2.5} color="#00402f" />
                )}
              </span>
            </div>

            <div className="ph2-card-center-icon">
              <div className="icon-bg">{etape.icon}</div>
            </div>

            <h3 className="ph2-card-title">{etape.title}</h3>

            <ul className="ph2-card-bullets">
              {etape.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>

            {etape.actionType === "button" && (
              <button
                type="button"
                className="ph2-card-action-btn"
                onClick={() => etape.route && navigate(etape.route)}
              >
                {etape.actionText}
                <ArrowRightIcon size={14} strokeWidth={2.5} />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="ph2-bottom-nav">
        <button
          type="button"
          className="ph2-nav-btn prev"
          onClick={handlePrev}
          disabled={activeTab === "2.1"}
        >
          <ArrowLeft size={16} strokeWidth={2.5} />
          Étape précédente
        </button>

        <button type="button" className="ph2-nav-btn next" onClick={handleNext}>
          {activeTab === "2.3" ? "Passer à la Phase 3" : "Étape suivante"}
          <ArrowRight size={16} strokeWidth={2.5} />
        </button>
      </div>

      <div className="ph2-notes">
        <div className="ph2-notes-icon">
          <span style={{ fontWeight: "bold", fontSize: "12px" }}>i</span>
        </div>
        <p className="ph2-notes-text">
          <strong>Notes :</strong> Le contenu présenté ici reflète les connaissances actuelles sur le contexte marocain — les discussions et entretiens avec les parties prenantes au cours de l&apos;élaboration peuvent révéler des détails supplémentaires permettant d&apos;affiner la politique.
        </p>
      </div>
    </div>
  );
}

function ArrowRightIcon({ size, strokeWidth }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}
