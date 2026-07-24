import React from "react";
import {
  FileText,
  Users,
  TrendingUp,
  Target,
  PlusCircle,
  ClipboardCheck,
  FileEdit,
  Layers,
  Clock,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";

export default function ValidationCadrageStep1() {
  const Card = ({ number, title, bullets, icon: Icon, gridArea }) => (
    <div className="vcs-card-container" style={{ gridArea }}>
      <div className="vcs-badge-num">{number}</div>
      <div className="vcs-icon-side">
        <div className="vcs-icon-bg">
          <Icon size={28} strokeWidth={1.5} />
        </div>
      </div>
      <div className="vcs-text-side">
        <h3 className="vcs-card-header">{title}</h3>
        <ul className="vcs-card-bullets">
          {bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      </div>
    </div>
  );

  return (
    <div className="vcs-wrapper">
      <style>{`
        .vcs-wrapper {
          font-family: 'Inter', sans-serif;
          padding: 20px 0 60px 0;
          color: #0F172A;
          position: relative;
        }

        .vcs-grid-container {
          position: relative;
          max-width: 1150px;
          margin: 0 auto;
        }

        /* --- THE SNAKE PATH (SVG) --- */
        .vcs-svg-connector {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          z-index: 1;
          pointer-events: none;
        }

        /* --- GRID --- */
        .vcs-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          grid-template-rows: repeat(3, 170px);
          gap: 24px 5%;
          position: relative;
          z-index: 2;
          margin: 0 6%;
        }

        /* --- CARD STYLING --- */
        .vcs-card-container {
          position: relative;
          background: #ffffff;
          border-radius: 12px;
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.04);
          border: 1px solid #f8fafc;
          height: 100%;
          box-sizing: border-box;
        }

        .vcs-badge-num {
          position: absolute;
          top: 8px;
          left: 8px;
          width: 24px;
          height: 24px;
          background: #00402f;
          color: #ffffff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 12px;
          z-index: 10;
        }

        .vcs-icon-bg {
          width: 48px;
          height: 48px;
          background: #f1f5f2;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #00402f;
          flex-shrink: 0;
        }

        .vcs-text-side {
          flex: 1;
        }

        .vcs-card-header {
          font-size: 13px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 8px 0;
          line-height: 1.2;
        }

        .vcs-card-bullets {
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .vcs-card-bullets li {
          font-size: 11px;
          color: #475569;
          line-height: 1.35;
          margin-bottom: 4px;
          position: relative;
          padding-left: 10px;
        }
        .vcs-card-bullets li:last-child {
          margin-bottom: 0;
        }

        .vcs-card-bullets li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 5px;
          width: 4px;
          height: 4px;
          background: #00402f;
          border-radius: 50%;
        }

        /* --- ARROWS --- */
        .vcs-arrow-icon {
          position: absolute;
          z-index: 5;
          color: #15803d;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        @media (max-width: 1024px) {
          .vcs-svg-connector {
            display: none;
          }

          .vcs-arrow-icon {
            display: none;
          }

          .vcs-grid {
            display: flex;
            flex-direction: column;
            gap: 16px;
            margin: 0;
          }

          .vcs-card-container {
            height: auto;
            min-height: 0;
          }
        }

        @media (max-width: 640px) {
          .vcs-wrapper {
            padding-bottom: 40px;
          }

          .vcs-card-container {
            flex-direction: column;
            align-items: flex-start;
            padding: 20px 16px 16px 16px;
          }

          .vcs-icon-bg {
            width: 40px;
            height: 40px;
          }

          .vcs-card-header {
            font-size: 12px;
          }
        }
      `}</style>

      <div className="vcs-grid-container">
        {/* SVG Continuous Path */}
        <svg className="vcs-svg-connector" viewBox="0 0 1150 558" preserveAspectRatio="none">
          <path 
            d="
              M 150 85 
              L 1080 85 
              A 30 30 0 0 1 1110 115 
              L 1110 249 
              A 30 30 0 0 1 1080 279 
              L 70 279 
              A 30 30 0 0 0 40 309 
              L 40 443 
              A 30 30 0 0 0 70 473 
              L 1000 473
              L 1080 473
            " 
            stroke="#eaf4eb" 
            strokeWidth="24" 
            fill="none" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
        </svg>

        {/* Precise Arrows centered in the bands */}
        <div className="vcs-arrow-icon" style={{ top: '85px', left: '34.5%', transform: 'translate(-50%, -50%)' }}><ChevronRight size={18} strokeWidth={3} /></div>
        <div className="vcs-arrow-icon" style={{ top: '85px', left: '65.5%', transform: 'translate(-50%, -50%)' }}><ChevronRight size={18} strokeWidth={3} /></div>
        
        <div className="vcs-arrow-icon" style={{ top: '279px', left: '65.5%', transform: 'translate(-50%, -50%)' }}><ChevronLeft size={18} strokeWidth={3} /></div>
        <div className="vcs-arrow-icon" style={{ top: '279px', left: '34.5%', transform: 'translate(-50%, -50%)' }}><ChevronLeft size={18} strokeWidth={3} /></div>
        
        <div className="vcs-arrow-icon" style={{ top: '473px', left: '34.5%', transform: 'translate(-50%, -50%)' }}><ChevronRight size={18} strokeWidth={3} /></div>
        <div className="vcs-arrow-icon" style={{ top: '473px', left: '65.5%', transform: 'translate(-50%, -50%)' }}><ChevronRight size={18} strokeWidth={3} /></div>
        <div className="vcs-grid">
          <Card 
            number="1" 
            title="1. Énoncé de l'enjeu" 
            bullets={["Présentation de l'enjeu", "Causes profondes de l'enjeu", "Justification de la nécessité d'une politique publique"]} 
            icon={FileText} 
            gridArea="1 / 1 / 2 / 2" 
          />
          <Card 
            number="2" 
            title="2. Interventions passées" 
            bullets={["Interventions antérieures et raisons de bilan des succès et échecs", "Politiques connexes en place pouvant être affectées"]} 
            icon={Users} 
            gridArea="1 / 2 / 2 / 3" 
          />
          <Card 
            number="3" 
            title="3. Coût de l'inaction" 
            bullets={["Estimation du cout de l'inaction (le cas échéant)", "Comparaison avec d'autres pays ayant relevé des défis similaires"]} 
            icon={TrendingUp} 
            gridArea="1 / 3 / 2 / 4" 
          />
          
          <Card 
            number="4" 
            title="4. Objectifs principaux" 
            bullets={["Objectif clé de la politique publique", "Développement des objectifs étendus détaillés de la politique publique"]} 
            icon={Target} 
            gridArea="2 / 3 / 3 / 4" 
          />
          <Card 
            number="5" 
            title="5. Champ d'application" 
            bullets={["Définition du champ d'application de la politique publique", "Liste des éléments exclus du champ d'application"]} 
            icon={PlusCircle} 
            gridArea="2 / 2 / 3 / 3" 
          />
          <Card 
            number="6" 
            title="6. Matrices Phase 1" 
            bullets={[
              "Matrice des interdépendances avec les autres politiques",
              "Matrice des parties prenantes",
              "Matrice des risques",
            ]} 
            icon={Layers} 
            gridArea="2 / 1 / 3 / 2" 
          />

          <Card 
            number="7" 
            title="7. Mise en œuvre et gouvernance" 
            bullets={["Définition des parties prenantes", "Consultation des parties prenantes", "Schéma collaboratif entre les acteurs", "Etudes à mener/existantes", "Cadrage budgétaire"]} 
            icon={ClipboardCheck} 
            gridArea="3 / 1 / 4 / 2" 
          />
          <Card 
            number="8" 
            title="8. Aperçu de la note de politique publique" 
            bullets={["Structure générale de la note"]} 
            icon={FileEdit} 
            gridArea="3 / 2 / 4 / 3" 
          />
          <Card
            number="9"
            title="9. Cadre temporel et délais"
            bullets={[
              "Délais de préparation de la note",
              "Définition des jalons intermédiaires et des dates de livraison",
            ]}
            icon={Clock}
            gridArea="3 / 3 / 4 / 4"
          />
        </div>
      </div>
    </div>
  );
}
