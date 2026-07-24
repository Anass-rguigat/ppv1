import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  Landmark,
  LayoutGrid,
  List,
  Megaphone,
  Send,
  Share2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../ims/AuthContext";
import { canAccessCncppGuidedTour } from "../../../../ims/access";
import { CNC_PP_NEW_POLICY_GUIDE_LABEL } from "../_shared/guide/newPolicyGuideLabels";

export default function CncppPhase3Page() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canGuidedTour = canAccessCncppGuidedTour(user);
  const [activeTab, setActiveTab] = useState("3.1");
  const [viewMode, setViewMode] = useState("grid");

  const etapes3_1 = [
    {
      id: "3.1.1",
      icon: <Share2 size={28} color="#00402f" strokeWidth={1.5} />,
      title:
        "Syndication des aspects stratégiques du projet de politique publique ou sectorielle avec les secrétaires généraux des départements et EEP concernés",
      bullets: [
        "Partage et alignement des aspects stratégiques du projet avec les secrétaires généraux des départements et EEP concernés.",
      ],
      actionType: "none",
      infoType: "dots",
    },
    {
      id: "3.1.2",
      icon: <Building2 size={28} color="#00402f" strokeWidth={1.5} />,
      title:
        "Syndication des aspects stratégiques du projet de politique publique ou sectorielle auprès du Ministère de l'Intérieur, des Services du Chef du Gouvernement, de la Direction du Budget et de la Direction en charge de la convergence",
      bullets: [
        "Syndication auprès des instances centrales en charge de la coordination, du budget et de la convergence.",
      ],
      actionType: "none",
      infoType: "dots",
    },
  ];

  const etapes3_2 = [
    {
      id: "3.2.1",
      icon: <Send size={28} color="#00402f" strokeWidth={1.5} />,
      title:
        "Diffusion du projet de politique publique ou sectorielle en amont de la tenue du conseil du gouvernement pendant lequel elle devra être délibérée",
      bullets: [
        "Diffusion du projet aux acteurs concernés avant la session du conseil du gouvernement.",
      ],
      actionType: "none",
      infoType: "dots",
    },
    {
      id: "3.2.2",
      icon: <CalendarDays size={28} color="#00402f" strokeWidth={1.5} />,
      title:
        "Mise à l'ordre du jour de la délibération officielle de la politique en conseil du gouvernement",
      bullets: [
        "Inscription formelle de la délibération à l'ordre du jour du conseil du gouvernement.",
      ],
      actionType: "none",
      infoType: "dots",
    },
    {
      id: "3.2.3",
      icon: <ClipboardList size={28} color="#00402f" strokeWidth={1.5} />,
      title: "Introduction d'une Checklist d'assurance qualité et de convergence",
      bullets: [
        "Utilisation de la checklist pour garantir la qualité et la convergence du projet avant délibération.",
      ],
      actionType: "button",
      actionText: "Consulter la checklist",
      infoType: "check",
      route: "/ims/cncpp/phase3/checklist",
    },
  ];

  const etapes3_3 = [
    {
      id: "3.3.1",
      icon: <Landmark size={28} color="#00402f" strokeWidth={1.5} />,
      title:
        "Délibération officielle de la politique publique dans le cadre d'une session du conseil du gouvernement",
      bullets: [
        "Délibération formelle du projet de politique publique en session du conseil du gouvernement.",
      ],
      actionType: "none",
      infoType: "dots",
    },
    {
      id: "3.3.2",
      icon: <Megaphone size={28} color="#00402f" strokeWidth={1.5} />,
      title:
        "Communication des conclusions officielles de la politique publique nouvellement adoptée",
      bullets: [
        "Diffusion des conclusions et décisions officielles suite à l'adoption de la politique.",
      ],
      actionType: "none",
      infoType: "dots",
    },
  ];

  const tabMeta = {
    "3.1": {
      sectionTitle: "Syndication",
      sectionSubtitle:
        "Syndiquez les aspects stratégiques du projet auprès des départements, EEP et instances centrales concernés.",
    },
    "3.2": {
      sectionTitle: "Préparation de la délibération du Conseil du gouvernement",
      sectionSubtitle:
        "Préparez la délibération : diffusion du projet, inscription à l'ordre du jour et checklist d'assurance qualité.",
    },
    "3.3": {
      sectionTitle: "Délibération et adoption en Conseil du gouvernement",
      sectionSubtitle:
        "Réalisez la délibération officielle et communiquez les conclusions de la politique adoptée.",
    },
  };

  const currentEtapes =
    activeTab === "3.1" ? etapes3_1 : activeTab === "3.2" ? etapes3_2 : etapes3_3;

  const handlePrev = () => {
    if (activeTab === "3.3") setActiveTab("3.2");
    if (activeTab === "3.2") setActiveTab("3.1");
  };

  const handleNext = () => {
    if (activeTab === "3.1") setActiveTab("3.2");
    else if (activeTab === "3.2") setActiveTab("3.3");
    else navigate("/ims/cncpp");
  };

  return (
    <div className="phase3-page">
      <style>{PHASE3_STYLES}</style>

      <div className="ph3-header-container">
        <div className="ph3-header-icon">
          <Landmark size={40} strokeWidth={2} color="#15803d" />
        </div>
        <div className="ph3-header-content">
          <div className="ph3-header-title-row">
            <h1 className="ph3-title">Phase 3 : Adoption</h1>
            <div className="ph3-duration">
              <Clock size={14} strokeWidth={2.5} />
              Durée totale de la phase : 1 à 2 mois
            </div>
          </div>
          <p className="ph3-subtitle">
            Processus d&apos;adoption qui réaffirme le rôle de la délibération en Conseil du gouvernement,
            outillé par la checklist d&apos;analyse de la convergence et une instance technique de validation.
          </p>
        </div>
        <div className="ph3-header-actions">
          <button type="button" className="ph3-back-btn" onClick={() => navigate("/ims/cncpp")}>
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
                  sessionStorage.removeItem("ims.phase3.adoptionGuideDraft");
                } catch {
                  /* ignore */
                }
                navigate("/ims/cncpp/phase3/adoption-guide");
              }}
            >
              <BookOpen size={16} strokeWidth={2.5} />
              {CNC_PP_NEW_POLICY_GUIDE_LABEL}
            </button>
          ) : null}
        </div>
      </div>

      <div className="ph3-timeline-wrap">
        <div className="ph3-timeline">
          <div
            className={`ph3-step ${activeTab === "3.1" ? "active" : ""}`}
            onClick={() => setActiveTab("3.1")}
          >
            <div className="ph3-step-circle">3.1</div>
            <div className="ph3-step-text">Syndication</div>
            {activeTab === "3.1" && <div className="ph3-step-underline" />}
          </div>

          <div className="ph3-step-connector" />

          <div
            className={`ph3-step ${activeTab === "3.2" ? "active" : ""}`}
            onClick={() => setActiveTab("3.2")}
          >
            <div className="ph3-step-circle">3.2</div>
            <div className="ph3-step-text">
              Préparation de la délibération
              <br />
              du Conseil du gouvernement
            </div>
            {activeTab === "3.2" && <div className="ph3-step-underline" />}
          </div>

          <div className="ph3-step-connector" />

          <div
            className={`ph3-step ${activeTab === "3.3" ? "active" : ""}`}
            onClick={() => setActiveTab("3.3")}
          >
            <div className="ph3-step-circle">3.3</div>
            <div className="ph3-step-text">
              Délibération et adoption en
              <br />
              Conseil du gouvernement
            </div>
            {activeTab === "3.3" && <div className="ph3-step-underline" />}
          </div>
        </div>
      </div>

      <div className="ph3-section-header">
        <div>
          <h2 className="ph3-section-title">{tabMeta[activeTab].sectionTitle}</h2>
          <p className="ph3-section-subtitle">{tabMeta[activeTab].sectionSubtitle}</p>
        </div>
        <div className="ph3-view-toggles">
          <button
            type="button"
            className={`ph3-view-btn ${viewMode === "grid" ? "active" : ""}`}
            onClick={() => setViewMode("grid")}
            aria-label="Vue grille"
          >
            <LayoutGrid size={18} strokeWidth={2.5} />
          </button>
          <button
            type="button"
            className={`ph3-view-btn ${viewMode === "list" ? "active" : ""}`}
            onClick={() => setViewMode("list")}
            aria-label="Vue liste"
          >
            <List size={18} strokeWidth={2.5} />
          </button>
        </div>
      </div>

      <div className={`ph3-cards-grid ${viewMode === "list" ? "list-view" : ""} ${currentEtapes.length >= 6 ? "grid-6" : "grid-5"}`}>
        {currentEtapes.map((etape) => (
          <div className="ph3-card" key={etape.id}>
            <div className="ph3-card-top">
              <span className="ph3-card-number">{etape.id}</span>
              <span className="ph3-card-icon-right">
                {etape.infoType === "check" && (
                  <CheckCircle2 size={18} strokeWidth={2.5} color="#00402f" />
                )}
              </span>
            </div>

            <div className="ph3-card-center-icon">
              <div className="icon-bg">{etape.icon}</div>
            </div>

            <h3 className="ph3-card-title">{etape.title}</h3>

            <ul className="ph3-card-bullets">
              {etape.bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>

            {etape.actionType === "button" && (
              <button
                type="button"
                className="ph3-card-action-btn"
                onClick={() => etape.route && navigate(etape.route)}
              >
                {etape.actionText}
                <ArrowRightIcon size={14} strokeWidth={2.5} />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="ph3-bottom-nav">
        <button
          type="button"
          className="ph3-nav-btn prev"
          onClick={handlePrev}
          disabled={activeTab === "3.1"}
        >
          <ArrowLeft size={16} strokeWidth={2.5} />
          Étape précédente
        </button>

        <button type="button" className="ph3-nav-btn next" onClick={handleNext}>
          {activeTab === "3.3" ? "Terminer" : "Étape suivante"}
          <ArrowRight size={16} strokeWidth={2.5} />
        </button>
      </div>

      <div className="ph3-notes">
        <div className="ph3-notes-icon">
          <span style={{ fontWeight: "bold", fontSize: "12px" }}>i</span>
        </div>
        <p className="ph3-notes-text">
          <strong>Notes :</strong> La phase d&apos;adoption consolide la délibération en Conseil du
          gouvernement et l&apos;alignement interministériel avant communication officielle des
          conclusions.
        </p>
      </div>
    </div>
  );
}

function ArrowRightIcon({ size, strokeWidth }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

const PHASE3_STYLES = `
  .phase3-page {
    margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
    padding: 32px 40px;
    font-family: 'Inter', system-ui, sans-serif;
    background: #ffffff;
    min-height: calc(100vh - 64px);
  }

  .ph3-header-container {
    display: flex;
    align-items: flex-start;
    gap: 20px;
    margin-bottom: 40px;
  }

  .ph3-header-icon {
    width: 80px;
    height: 80px;
    background: #eaf4eb;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .ph3-header-content { flex: 1; }

  .ph3-header-title-row {
    display: flex;
    align-items: center;
    gap: 24px;
    margin-bottom: 8px;
    margin-top: 4px;
    flex-wrap: wrap;
  }

  .ph3-title {
    font-size: 26px;
    font-weight: 700;
    color: #00402f;
    margin: 0;
  }

  .ph3-duration {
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

  .ph3-subtitle {
    font-size: 14px;
    color: #475569;
    line-height: 1.5;
    margin: 0;
    max-width: 700px;
  }

  .ph3-back-btn {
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
  .ph3-back-btn:hover { background: #f8fafc; }

  .ph3-header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-shrink: 0;
    margin-top: 4px;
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

  .ph3-timeline-wrap {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24px;
    margin-bottom: 44px;
    padding: 0 20px;
  }

  .ph3-timeline {
    display: flex;
    align-items: center;
    flex: 1;
    min-width: 0;
  }

  .ph3-step {
    display: flex;
    align-items: center;
    gap: 12px;
    position: relative;
    cursor: pointer;
  }

  .ph3-step-circle {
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

  .ph3-step.active .ph3-step-circle {
    background: #00402f;
    border-color: #00402f;
    color: #ffffff;
  }

  .ph3-step:not(.active):hover .ph3-step-circle {
    border-color: #00402f;
    color: #00402f;
    background: #f4fcf7;
    transform: scale(1.08);
    box-shadow: 0 4px 6px -1px rgba(0, 64, 47, 0.1);
  }

  .ph3-step-text {
    font-size: 13px;
    font-weight: 600;
    color: #00402f;
    line-height: 1.4;
    transition: all 0.2s ease;
  }

  .ph3-step:not(.active) .ph3-step-text { color: #475569; }
  .ph3-step:not(.active):hover .ph3-step-text { color: #00402f; }

  .ph3-step-underline {
    position: absolute;
    bottom: -12px;
    left: 48px;
    right: 0;
    height: 2px;
    background: #00402f;
  }

  .ph3-step-connector {
    width: 80px;
    height: 2px;
    background: #e2e8f0;
    margin: 0 16px;
    flex-shrink: 0;
  }

  .ph3-section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
    gap: 16px;
  }

  .ph3-section-title {
    font-size: 18px;
    font-weight: 700;
    color: #0f172a;
    margin: 0 0 8px 0;
  }

  .ph3-section-subtitle {
    font-size: 13px;
    color: #475569;
    margin: 0;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .ph3-section-subtitle::before {
    content: "";
    display: inline-block;
    width: 20px;
    height: 3px;
    background: #00402f;
    flex-shrink: 0;
  }

  .ph3-view-toggles {
    display: flex;
    background: #ffffff;
    border-radius: 8px;
    padding: 2px;
    border: 1px solid #e2e8f0;
    flex-shrink: 0;
  }

  .ph3-view-btn {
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

  .ph3-view-btn.active {
    background: #00402f;
    color: #ffffff;
  }

  .ph3-cards-grid:not(.list-view) {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 40px;
    justify-content: flex-start;
  }

  .ph3-cards-grid:not(.list-view) .ph3-card {
    flex: 0 0 calc((100% - (4 * 16px)) / 5);
    min-width: 0;
  }

  .ph3-cards-grid.grid-6:not(.list-view) .ph3-card {
    flex: 0 0 calc((100% - (5 * 16px)) / 6);
  }

  .ph3-cards-grid.list-view {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 40px;
  }

  .ph3-cards-grid.list-view .ph3-card {
    flex-direction: row;
    align-items: center;
    padding: 16px 24px;
  }

  .ph3-cards-grid.list-view .ph3-card-top {
    margin-bottom: 0;
    margin-right: 16px;
  }
  .ph3-cards-grid.list-view .ph3-card-icon-right { display: none; }

  .ph3-cards-grid.list-view .ph3-card-center-icon {
    margin-bottom: 0;
    margin-right: 20px;
  }
  .ph3-cards-grid.list-view .ph3-card-center-icon .icon-bg {
    width: 48px;
    height: 48px;
  }

  .ph3-cards-grid.list-view .ph3-card-title {
    min-height: auto;
    text-align: left;
    margin: 0;
    flex: 1;
    font-size: 13px;
  }

  .ph3-cards-grid.list-view .ph3-card-bullets {
    margin: 0 24px;
    flex: 2;
  }

  .ph3-cards-grid.list-view .ph3-card-action-btn {
    width: 200px;
    flex-shrink: 0;
  }

  .ph3-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    box-shadow: 0 1px 3px rgba(0,0,0,0.02);
  }

  .ph3-card-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .ph3-card-number {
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

  .ph3-card-icon-right { color: #94a3b8; }

  .ph3-card-center-icon {
    display: flex;
    justify-content: center;
    margin-bottom: 16px;
  }

  .ph3-card-center-icon .icon-bg {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: #eaf4eb;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .ph3-card-title {
    font-size: 12px;
    font-weight: 700;
    color: #0f172a;
    text-align: center;
    margin: 0 0 16px 0;
    line-height: 1.4;
    min-height: 70px;
  }

  .ph3-card-bullets {
    padding-left: 12px;
    margin: 0 0 20px 0;
    font-size: 11px;
    color: #475569;
    line-height: 1.5;
    flex: 1;
  }

  .ph3-card-bullets li { margin-bottom: 6px; }
  .ph3-card-bullets li::marker { color: #64748b; }

  .ph3-card-action-btn {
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
  .ph3-card-action-btn:hover { background: #064e3b; }

  .ph3-notes {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    padding: 16px 20px;
    border-radius: 8px;
    margin-bottom: 40px;
  }

  .ph3-notes-icon {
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

  .ph3-notes-text {
    font-size: 12px;
    color: #475569;
    line-height: 1.6;
    margin: 0;
  }
  .ph3-notes-text strong { color: #0f172a; }

  .ph3-bottom-nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 40px;
    border-top: 1px solid #e2e8f0;
    padding-top: 24px;
  }

  .ph3-nav-btn {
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

  .ph3-nav-btn.prev {
    background: #ffffff;
    border: 1px solid #cbd5e1;
    color: #475569;
  }
  .ph3-nav-btn.prev:hover:not(:disabled) {
    background: #f8fafc;
    color: #0f172a;
  }
  .ph3-nav-btn.prev:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    visibility: hidden;
  }

  .ph3-nav-btn.next {
    background: #00402f;
    border: 1px solid #00402f;
    color: #ffffff;
    margin-left: auto;
  }
  .ph3-nav-btn.next:hover {
    background: #064e3b;
    border-color: #064e3b;
  }

  @media (max-width: 1200px) {
    .ph3-cards-grid:not(.list-view) .ph3-card {
      flex: 0 0 calc((100% - (2 * 16px)) / 3) !important;
    }
  }
  @media (max-width: 900px) {
    .ph3-cards-grid:not(.list-view) .ph3-card {
      flex: 0 0 100% !important;
    }
    .ph3-timeline-wrap {
      flex-direction: column;
      align-items: stretch;
      gap: 16px;
    }
    .ph3-timeline {
      flex-wrap: wrap;
      gap: 16px;
    }
    .ph3-step-connector { display: none; }
    .ph3-header-actions {
      flex-wrap: wrap;
      justify-content: flex-end;
    }
  }
`;


