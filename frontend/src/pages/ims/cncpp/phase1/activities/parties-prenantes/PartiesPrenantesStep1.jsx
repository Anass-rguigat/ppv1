import React from "react";
import { Building2, ClipboardCheck, Users, AlertTriangle, Handshake, User, Award, BarChart3, MessageSquare, ChevronRight, Star } from "lucide-react";

export default function PartiesPrenantesStep1() {
  return (
    <div className="pp-step1">
      <style>{`
        .pp-step1 {
          font-family: 'Inter', sans-serif;
        }

        .pp-star-bar {
          background: #eaf4eb;
          border-radius: 8px;
          padding: 12px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 32px;
        }

        .pp-star-icon {
          width: 36px;
          height: 36px;
          background: #ffffff;
          border-radius: 50%;
          border: 2px solid #00402f;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .pp-star-bar span {
          font-size: 14px;
          font-weight: 700;
          color: #00402f;
        }

        .pp-cards-row {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 16px;
          margin-bottom: 32px;
        }

        .pp-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 24px 16px 16px;
          position: relative;
          text-align: center;
          box-shadow: 0 1px 2px rgba(0,0,0,0.05);
        }

        .pp-card-number {
          position: absolute;
          top: -12px;
          left: 16px;
          width: 24px;
          height: 24px;
          background: #15803d;
          color: #ffffff;
          font-size: 12px;
          font-weight: 700;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
        }

        .pp-card-icon {
          margin-bottom: 12px;
          display: flex;
          justify-content: center;
        }

        .pp-card p {
          font-size: 12px;
          color: #475569;
          line-height: 1.5;
          margin: 0;
        }

        .pp-flow-container {
          background: #f8fafc;
          border-radius: 12px;
          padding: 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .pp-flow-step {
          display: flex;
          align-items: center;
          gap: 12px;
          flex: 1;
        }

        .pp-flow-letter {
          width: 32px;
          height: 32px;
          flex-shrink: 0;
          background: #00402f;
          color: #ffffff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 14px;
        }

        .pp-flow-step p {
          font-size: 13px;
          font-weight: 600;
          color: #00402f;
          margin: 0;
          line-height: 1.4;
        }

        .pp-flow-arrow {
          width: 20px;
          height: 20px;
          background: #15803d;
          color: #ffffff;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        @media (max-width: 1024px) {
          .pp-cards-row {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 20px 14px;
          }

          .pp-flow-container {
            flex-direction: column;
            align-items: stretch;
            gap: 16px;
          }

          .pp-flow-step {
            flex: none;
          }

          .pp-flow-arrow {
            align-self: center;
            transform: rotate(90deg);
          }
        }

        @media (max-width: 640px) {
          .pp-cards-row {
            grid-template-columns: 1fr;
          }

          .pp-star-bar {
            flex-direction: column;
            align-items: flex-start;
            gap: 10px;
          }

          .pp-flow-container {
            padding: 16px;
          }
        }
      `}</style>

      <div className="pp-star-bar">
        <div className="pp-star-icon">
          <Star fill="#00402f" color="#00402f" size={18} />
        </div>
        <span>5 Questions clés pour déterminer les différentes composantes de la matrice des parties prenantes</span>
      </div>

      <div className="pp-cards-row">
        <div className="pp-card">
          <div className="pp-card-number">1</div>
          <div className="pp-card-icon"><Building2 size={24} strokeWidth={1.5} color="#15803d" /></div>
          <p>Qui sont les <strong style={{color: '#15803d'}}>départements ministériels et entités non gouvernementales (porteurs ou chef de file)</strong> pour lesquelles la matrice des interdépendances est développée ?</p>
        </div>

        <div className="pp-card">
          <div className="pp-card-number">2</div>
          <div className="pp-card-icon"><ClipboardCheck size={24} strokeWidth={1.5} color="#15803d" /></div>
          <p>Qui <strong style={{color: '#15803d'}}>contribue</strong> à la mise en œuvre de la politique et <strong style={{color: '#15803d'}}>qui sera potentiellement affecté</strong> si la politique est mise en œuvre ?</p>
        </div>

        <div className="pp-card">
          <div className="pp-card-number">3</div>
          <div className="pp-card-icon"><Users size={24} strokeWidth={1.5} color="#15803d" /></div>
          <p>Quels <strong style={{color: '#15803d'}}>types d'apports</strong> chaque acteur peut fournir à la politique à travers celles qu'il porte déjà (pour les DM et autres entités publiques) ou de manière intrinsèque en tant qu'acteur concerné / intéressé ?</p>
        </div>

        <div className="pp-card">
          <div className="pp-card-number">4</div>
          <div className="pp-card-icon"><AlertTriangle size={24} strokeWidth={1.5} color="#15803d" /></div>
          <p>Quel est le <strong style={{color: '#15803d'}}>niveau de criticité</strong> de sa contribution pour la réussite de la politique ?</p>
        </div>

        <div className="pp-card">
          <div className="pp-card-number">5</div>
          <div className="pp-card-icon"><Handshake size={24} strokeWidth={1.5} color="#15803d" /></div>
          <p>Comment <strong style={{color: '#15803d'}}>l'impliquer</strong>, pour s'assurer de disposer de sa contribution ?</p>
        </div>
      </div>

      <div className="pp-flow-container">
        <div className="pp-flow-step">
          <div className="pp-flow-letter">A</div>
          <p>Identification des parties prenantes de la politique publique ou sectorielle</p>
        </div>

        <div className="pp-flow-arrow"><ChevronRight size={12} strokeWidth={3} /></div>

        <div className="pp-flow-step">
          <div className="pp-flow-letter">B</div>
          <p>Qualification de la contribution de chaque partie prenante à la politique</p>
        </div>

        <div className="pp-flow-arrow"><ChevronRight size={12} strokeWidth={3} /></div>

        <div className="pp-flow-step">
          <div className="pp-flow-letter">C</div>
          <p>Niveau d'importance / criticité de la contribution pour réussir la politique</p>
        </div>

        <div className="pp-flow-arrow"><ChevronRight size={12} strokeWidth={3} /></div>

        <div className="pp-flow-step">
          <div className="pp-flow-letter">D</div>
          <p>Modalité d'implication des parties prenantes Informer – Consulter – Concerter – Cocréer</p>
        </div>
      </div>

    </div>
  );
}
