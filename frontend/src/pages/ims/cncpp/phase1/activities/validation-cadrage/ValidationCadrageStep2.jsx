import React, { useState } from "react";
import {
  TrendingUp,
  Target,
  PlusCircle,
  ChevronDown,
  ChevronUp,
  Info,
  FileText,
  Users,
  ClipboardCheck,
  FileEdit,
  Clock,
  Layers,
} from "lucide-react";

const AccordionCard = ({ sectionNum, title, description, icon: Icon, iconClass, bullets, isOpen, onToggle }) => {
  return (
    <div className="vcs2-card">
      <div className="vcs2-card-header" onClick={onToggle}>
        <div className={`vcs2-icon-wrap ${iconClass}`}>
          <Icon size={24} />
        </div>
        <div className="vcs2-header-text">
          <h3>Section {sectionNum} – {title}</h3>
          <p>{description}</p>
        </div>
        <div className="vcs2-chevron">
          {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </div>
      {isOpen && (
        <div className="vcs2-card-body">
          <div className="vcs2-content-box">
            <ul>
              {bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default function ValidationCadrageStep2() {
  const [activeSection, setActiveSection] = useState(null);

  const toggleSection = (num) => {
    setActiveSection(prev => prev === num ? null : num);
  };

  const expanded = {
    1: activeSection === 1,
    2: activeSection === 2,
    3: activeSection === 3,
    4: activeSection === 4,
    5: activeSection === 5,
    6: activeSection === 6,
    7: activeSection === 7,
    8: activeSection === 8,
    9: activeSection === 9,
  };

  return (
    <div className="vcs2-container">
      <style>{`
        .vcs2-container {
          padding-top: 10px;
        }

        .vcs2-card {
          border: 1px solid #f1f5f9;
          border-radius: 12px;
          background: #ffffff;
          margin-bottom: 20px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.02);
          overflow: hidden;
          transition: all 0.2s ease-in-out;
        }
        .vcs2-card:hover {
          border-color: #cbd5e1;
        }
        
        .vcs2-card-header {
          display: flex;
          align-items: center;
          padding: 24px;
          background: #ffffff;
          cursor: pointer;
          user-select: none;
        }
        
        .vcs2-icon-wrap {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 20px;
          flex-shrink: 0;
        }
        
        .vcs2-icon-1 { background: #f0fdfa; color: #0d9488; }
        .vcs2-icon-2 { background: #fffbeb; color: #d97706; }
        .vcs2-icon-3 { background: #f0fdf4; color: #16a34a; }
        .vcs2-icon-4 { background: #e0f2fe; color: #0284c7; }
        .vcs2-icon-5 { background: #eff6ff; color: #3b82f6; }
        .vcs2-icon-6 { background: #fff1f2; color: #e11d48; }
        .vcs2-icon-7 { background: #ecfdf5; color: #059669; }
        .vcs2-icon-8 { background: #fdf4ff; color: #c026d3; }
        .vcs2-icon-9 { background: #fef9c3; color: #a16207; }

        .vcs2-header-text {
          flex: 1;
        }
        
        .vcs2-header-text h3 {
          margin: 0 0 6px 0;
          font-size: 16px;
          font-weight: 700;
          color: #0f172a;
        }
        
        .vcs2-header-text p {
          margin: 0;
          font-size: 13px;
          color: #64748b;
          font-style: italic;
        }

        .vcs2-chevron {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: #f8fafc;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #475569;
          transition: transform 0.2s;
        }

        .vcs2-card-body {
          padding: 0 24px 24px 24px;
        }

        .vcs2-content-box {
          background: #fdfcf4;
          border: 1px solid #fef3c7;
          border-radius: 8px;
          padding: 20px 24px;
        }

        .vcs2-content-box ul {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .vcs2-content-box li {
          font-size: 13px;
          color: #334155;
          margin-bottom: 12px;
          position: relative;
          padding-left: 16px;
          line-height: 1.5;
        }
        .vcs2-content-box li:last-child {
          margin-bottom: 0;
        }
        .vcs2-content-box li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 7px;
          width: 5px;
          height: 5px;
          background: #475569;
          border-radius: 50%;
        }

        .vcs2-note {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 16px 20px;
          margin-top: 40px;
        }
        .vcs2-note-icon {
          width: 24px;
          height: 24px;
          background: #00402f;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          flex-shrink: 0;
        }
        .vcs2-note p {
          margin: 0;
          font-size: 12px;
          color: #475569;
          line-height: 1.6;
        }
        .vcs2-note strong {
          color: #0f172a;
          font-weight: 700;
        }

        @media (max-width: 640px) {
          .vcs2-card-header {
            flex-wrap: wrap;
            gap: 12px;
            padding: 16px;
          }

          .vcs2-icon-wrap {
            margin-right: 0;
          }

          .vcs2-header-text h3 {
            font-size: 15px;
          }

          .vcs2-card-body {
            padding: 0 16px 16px 16px;
          }

          .vcs2-content-box {
            padding: 16px;
          }

          .vcs2-note {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      <AccordionCard 
        sectionNum="1"
        title="Énoncé du problème"
        description="Cette section présente le problème politique et fournit l'historique, le contexte et les données permettant de comprendre pourquoi une politique publique ou sectorielle est nécessaire."
        icon={FileText}
        iconClass="vcs2-icon-1"
        isOpen={expanded[1]}
        onToggle={() => toggleSection(1)}
        bullets={[
          "Quel est le problème, la situation ou l'évolution principale qui nécessite la formulation d'une politique ?",
          "Quels sont les éléments qui justifient la nécessité d'une politique ?",
          "Quelles sont les causes profondes de la problématique ?"
        ]}
      />

      <AccordionCard 
        sectionNum="2"
        title="Interventions passées"
        description="La section informe sur les initiatives passées de résolution de la problématique et sur les politiques existantes ou connexes – et explique pourquoi elles ont été insuffisantes."
        icon={Users}
        iconClass="vcs2-icon-2"
        isOpen={expanded[2]}
        onToggle={() => toggleSection(2)}
        bullets={[
          "Quelles sont les interventions qui ont été engagées par le passé pour résoudre le problème, mais qui ont échoué, et pourquoi ?",
          "Quelles politiques connexes ou existantes sont actuellement en place pour tenter de résoudre ce problème ? Pourquoi sont-elles insuffisantes ?"
        ]}
      />

      <AccordionCard 
        sectionNum="3"
        title="Conséquences de l'inaction"
        description="La section souligne également l'importance de l'élaboration de la politique en décrivant les conséquences potentielles du maintien du statu quo."
        icon={TrendingUp}
        iconClass="vcs2-icon-3"
        isOpen={expanded[3]}
        onToggle={() => toggleSection(3)}
        bullets={[
          "Pourquoi est-il dans l'intérêt (économique/social/politique) du pays d'agir et de s'attaquer au problème ?",
          "Que se passerait-il si aucune mesure n'était prise pour résoudre le problème ?",
          "Quel est le degré d'urgence ?"
        ]}
      />

      <AccordionCard 
        sectionNum="4"
        title="Objectifs principaux"
        description="Après avoir encadré la problématique dans les sections précédentes, cette section précise les actions de la politique, en définissant clairement ses objectifs."
        icon={Target}
        iconClass="vcs2-icon-4"
        isOpen={expanded[4]}
        onToggle={() => toggleSection(4)}
        bullets={[
          "Quel est l'objectif principal de la politique ? Quel problème résout-elle ? (haut niveau)",
          "Quels sont les principaux objectifs de la politique ? (détaillés)",
          "Quelles sont les questions clés auxquelles la politique doit répondre ?"
        ]}
      />

      <AccordionCard 
        sectionNum="5"
        title="Champ d'application"
        description="La section apporte davantage de clarté à l'entité mandatée en précisant clairement ce qui est inclus et ce qui est exclu du cadre de la politique."
        icon={PlusCircle}
        iconClass="vcs2-icon-5"
        isOpen={expanded[5]}
        onToggle={() => toggleSection(5)}
        bullets={[
          "Quel est le champ d'application de cette politique ?",
          "Qu'est-ce qui est explicitement en dehors du champ d'application de cette politique ?"
        ]}
      />

      <AccordionCard
        sectionNum="6"
        title="La mise en œuvre"
        description="La section définit l'appropriation de l'élaboration de la politique par l'entité mandatée, décrit le soutien que les SCG apporteront, précise les principes d'organisation, identifie les parties prenantes minimales à inclure, et prend en compte le budget nécessaire."
        icon={ClipboardCheck}
        iconClass="vcs2-icon-6"
        isOpen={expanded[6]}
        onToggle={() => toggleSection(6)}
        bullets={[
          "Quelle est l'agence chef de file (c'est-à-dire l'entité mandatée) qui élaborera la note de politique publique ?",
          "Comment les SCG soutiendront-t-ils l'entité mandatée dans l'élaboration de la politique publique ou sectorielle ?",
          "Un groupe de travail interministériel est-il nécessaire pour élaborer cette note de politique publique ? Quelles sont les principales parties prenantes ?",
          "D'autres autorisations doivent-elles être accordées à l'entité mandatée ? (par exemple, l'autorisation d'approcher d'autres départements)",
          "De quel budget proviendront les fonds nécessaires ? (par exemple pour les réunions, les publications, etc.)",
        ]}
      />

      <AccordionCard
        sectionNum="7"
        title="Matrices Phase 1"
        description="Les matrices Phase 1 recensent les interdépendances, les parties prenantes et les risques liés à la politique publique."
        icon={Layers}
        iconClass="vcs2-icon-7"
        isOpen={expanded[7]}
        onToggle={() => toggleSection(7)}
        bullets={[
          "Matrice des interdépendances avec les autres politiques",
          "Matrice des parties prenantes",
          "Matrice des risques",
        ]}
      />

      <AccordionCard
        sectionNum="8"
        title="Aperçu de la note de politique"
        description="La section introduit et explique à l'entité mandatée la note de politique à utiliser comme cadre pour l'élaboration de la politique."
        icon={FileEdit}
        iconClass="vcs2-icon-8"
        isOpen={expanded[8]}
        onToggle={() => toggleSection(8)}
        bullets={[
          "Qu'est-ce qu'une note de politique (modèle et guide en annexe)",
          "Quelle est la structure de la note politique ?",
          "Quel est l'intérêt de la note de politique ?",
        ]}
      />

      <AccordionCard
        sectionNum="9"
        title="Cadre temporel et délais"
        description="La section fixe un délai précis et sans ambiguïté pour le retour de la note de politique élaborée."
        icon={Clock}
        iconClass="vcs2-icon-9"
        isOpen={expanded[9]}
        onToggle={() => toggleSection(9)}
        bullets={[
          "Quelle est la date butoir pour la présentation aux SCG d'une note de politique détaillée ?",
          "Si des sous-objectifs sont spécifiés (si nécessaire) : quelle est la date cible pour chaque sous-objectif spécifié ?",
        ]}
      />

      <div className="vcs2-note">
        <div className="vcs2-note-icon">
          <Info size={14} strokeWidth={3} />
        </div>
        <p><strong>Notes :</strong> 1. Le contenu présenté ici reflète les connaissances actuelles sur le contexte marocain - les discussions et les entretiens avec les parties prenantes/experts au cours de l'élaboration de la politique du paysage peuvent révéler des détails supplémentaires permettant d'affiner la politique</p>
      </div>

    </div>
  );
}
