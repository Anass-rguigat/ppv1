import React from "react";
import { Target, Share2, Presentation, ShieldCheck, FileText } from "lucide-react";

export default function InterdependancesStep2() {
  return (
    <div className="step2-content">
      <style>{`
        .step2-content {
          font-family: 'Inter', sans-serif;
        }
        
        .step2-table-wrapper {
          margin-bottom: 24px;
        }
        
        .step2-table {
          width: 100%;
          border-collapse: collapse;
          border-radius: 8px;
          overflow: hidden;
          border: 1px solid #cbd5e1;
        }
        
        .step2-table th, .step2-table td {
          border: 1px solid #cbd5e1;
          text-align: center;
          padding: 12px 16px;
          font-size: 13px;
        }
        
        .step2-table th {
          background: #ffffff;
          color: #1e293b;
          font-weight: 600;
        }
        
        .step2-table td:first-child {
          font-weight: 700;
          color: #1e293b;
          background: #ffffff;
        }

        .s2-bg-red { background: #fecaca; color: #7f1d1d; }
        .s2-bg-green { background: #dcfce7; color: #166534; }
        .s2-bg-gray { background: #f1f5f9; color: #475569; }

        .step2-lower-section {
          position: relative;
          padding-top: 24px;
        }

        .step2-legend-row {
          display: flex;
          align-items: center;
          margin-bottom: 32px;
        }

        .s2-legend-items {
          display: flex;
          gap: 24px;
        }

        .s2-legend-item {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
        }
        
        .s2-legend-box {
          width: 32px;
          height: 16px;
          border-radius: 4px;
        }

        .s2-info-card {
          background: #eaf4eb;
          border-radius: 8px;
          padding: 16px;
          display: flex;
          gap: 12px;
          align-items: center;
          width: 320px;
          flex-shrink: 0;
        }

        .s2-info-card p {
          margin: 0;
          font-size: 13px;
          color: #00402f;
          line-height: 1.5;
        }

        .s2-list {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .s2-list-item {
          display: flex;
          gap: 16px;
          align-items: flex-start;
          position: relative;
        }

        .item-with-line::before {
          content: '';
          position: absolute;
          top: 56px;
          left: 26px;
          bottom: -10px;
          border-left: 1px dashed #15803d;
          z-index: 0;
          opacity: 0.5;
        }

        .item-with-line::after {
          content: '';
          position: absolute;
          bottom: -14px;
          left: 26px;
          transform: translateX(-50%);
          border-left: 4px solid transparent;
          border-right: 4px solid transparent;
          border-top: 6px solid rgba(21, 128, 61, 0.5); /* Matching the line opacity */
          z-index: 1;
        }

        .s2-icon-wrap {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          border: 1px solid #15803d;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: #ffffff;
          color: #15803d;
          z-index: 2;
          position: relative;
        }
        
        .s2-icon-wrap.solid {
          background: #15803d;
          color: #ffffff;
          border: none;
        }

        .s2-box {
          flex: 1;
          border: 1px solid #94a3b8;
          border-radius: 8px;
          padding: 16px 20px;
          font-size: 13px;
          color: #1e293b;
          line-height: 1.6;
          background: #ffffff;
        }

        .s2-list-item-with-card {
          display: flex;
          gap: 20px;
          align-items: flex-start;
        }

        .s2-box.solid {
          background: #eaf4eb;
          border: none;
          color: #00402f;
          display: flex;
          align-items: center;
        }
        
        .s2-box ul {
          margin: 12px 0 0 0;
          padding-left: 24px;
          list-style-type: disc;
        }
        
        .s2-box li {
          margin-bottom: 8px;
          display: list-item;
          padding-left: 4px;
        }
        
        .s2-box li:last-child {
          margin-bottom: 0;
        }

        @media (max-width: 1024px) {
          .step2-content {
            min-width: 0;
            max-width: 100%;
            overflow-x: clip;
          }

          .step2-table-wrapper {
            width: 100%;
            max-width: 100%;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            margin: 0 0 20px;
          }

          .step2-table {
            min-width: 520px;
          }

          .step2-legend-row {
            flex-wrap: wrap;
          }

          .s2-legend-items {
            flex-wrap: wrap;
            gap: 12px;
          }
        }

        @media (max-width: 900px) {
          .s2-list-item-with-card {
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 16px;
          }

          .s2-info-card {
            width: 100% !important;
            max-width: none !important;
            flex-shrink: 1 !important;
            box-sizing: border-box;
          }

          .s2-list-item {
            flex-direction: column;
            align-items: stretch;
          }

          .s2-list-item .s2-box {
            width: 100%;
            min-width: 0;
            box-sizing: border-box;
          }

          .item-with-line::before,
          .item-with-line::after {
            display: none;
          }
        }

        @media (max-width: 640px) {
          .step2-table {
            min-width: 480px;
          }

          .s2-legend-item {
            font-size: 12px;
          }
        }

      `}</style>

      <div className="step2-table-wrapper">
        <table className="step2-table">
          <thead>
            <tr>
              <th></th>
              <th>PP.S1</th>
              <th>PP.S2</th>
              <th>PP.S3</th>
              <th>PP.S4</th>
              <th>PP.S5</th>
              <th>PP.S6</th>
              <th>...</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Objectifs</td>
              <td className="s2-bg-red">xx</td>
              <td className="s2-bg-green">xx</td>
              <td className="s2-bg-gray">xx</td>
              <td className="s2-bg-gray">xx</td>
              <td className="s2-bg-green">xx</td>
              <td className="s2-bg-red">xx</td>
              <td className="s2-bg-gray">xx</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="step2-legend-row">
        <div className="s2-legend-items">
          <div className="s2-legend-item"><div className="s2-legend-box" style={{ background: '#dcfce7' }}></div> Synergie</div>
          <div className="s2-legend-item"><div className="s2-legend-box" style={{ background: '#f2f2f2' }}></div> Neutralité</div>
          <div className="s2-legend-item"><div className="s2-legend-box" style={{ background: '#fecaca' }}></div> Chevauchement</div>
        </div>
      </div>

      <div className="s2-list">
        <div className="s2-list-item-with-card">
          <div className="s2-list-item item-with-line" style={{ flex: 1 }}>
            <div className="s2-icon-wrap"><Target size={24} strokeWidth={1.5} /></div>
            <div className="s2-box">
              À cette étape, <strong>seuls les objectifs</strong> de la politique publique ou sectorielle potentielle et ceux des politiques existantes <strong>sont comparés afin de s'assurer qu'aucune redondance majeure</strong> ne soit impliquée dans l'élaboration de la nouvelle politique et que les <strong>parties prenantes clés soient identifiées puis catégorisées</strong> selon leur potentielle incidence sur la politique à venir.
            </div>
          </div>
          <div className="s2-info-card">
            <FileText size={20} color="#15803d" style={{ flexShrink: 0 }} />
            <p>Cette première matrice <strong>sera réalisée par le chef de file</strong> qui pourra être <strong>supporté par le MICEPP</strong></p>
          </div>
        </div>

        <div className="s2-list-item item-with-line">
          <div className="s2-icon-wrap"><Share2 size={24} strokeWidth={1.5} /></div>
          <div className="s2-box">
            Une première étude croisée des objectifs des politiques publiques ou sectorielles existantes, leur gouvernance et les principales parties prenantes permettront de catégoriser le type d'interdépendances :
            <ul>
              <li><strong style={{ color: '#16a34a' }}>Synergie</strong> : Les objectifs de la politique potentielle et d'une politique existante sont complémentaires et se renforcent mutuellement.</li>
              <li><strong style={{ color: '#64748b' }}>Neutralité</strong> : Les objectifs des politiques comparées ne sont pas liés et peuvent évoluer de manière indépendante.</li>
              <li><strong style={{ color: '#dc2626' }}>Chevauchement</strong> : Certains objectifs sont similaires, créant un risque de redondance et d'inefficacité.</li>
            </ul>
          </div>
        </div>

        <div className="s2-list-item item-with-line">
          <div className="s2-icon-wrap"><Presentation size={24} strokeWidth={1.5} /></div>
          <div className="s2-box">
            Suite à cette catégorisation préliminaire, trois options décisionnelles pourront se présenter :
            <ul>
              <li><strong style={{ color: '#16a34a' }}>Collaboration</strong> : Composantes (programmes ou projets) synergiques optimisent ressources et objectifs communs, renforçant coordination et résultats.</li>
              <li><strong style={{ color: '#d97706' }}>Évolution indépendante</strong> : Composantes (programmes ou projets) se séparent et poursuivent des objectifs distincts après interaction initiale.</li>
              <li><strong style={{ color: '#dc2626' }}>Compromis</strong> : Ajustement des priorités et réallocation des ressources pour concilier objectifs et éviter conflits.</li>
            </ul>
          </div>
        </div>

        <div className="s2-list-item">
          <div className="s2-icon-wrap solid"><ShieldCheck size={24} strokeWidth={1.5} /></div>
          <div className="s2-box solid">
            <strong>Cette première catégorisation des interdépendances est essentielle pour garantir que la nouvelle politique publique ou sectorielle s'intègre de façon additive dans l'architecture des politiques publiques et l'environnement institutionnel existants</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
