import React from "react";
import { FileEdit, FileText } from "lucide-react";

export function ValidationCadrageGuideStep1Header() {
  return (
    <div className="vcg-header-row">
      <div className="vcg-header-main">
        <div className="vcg-icon-box">
          <FileEdit size={40} strokeWidth={1.5} />
        </div>
        <div className="vcg-header-info">
          <h2>
            Le modèle de note de politique publique comporte 7 sections permettant de saisir les propositions clés, le
            rationnel et la méthodologie d&apos;élaboration de la politique
          </h2>
          <p>
            Ce modèle structuré guide la préparation d&apos;une note de politique publique alignée sur les
            problématiques, le champ d&apos;application, la mise en œuvre et gouvernance, ainsi que les matrices
            Phase&nbsp;1 (interdépendances, parties prenantes, risques).
          </p>
        </div>
      </div>
    </div>
  );
}

export function ValidationCadrageGuideStep2Header() {
  return (
    <div className="vcg-header-row">
      <div className="vcg-header-main">
        <div className="vcg-icon-box">
          <FileText size={40} strokeWidth={1.5} />
        </div>
        <div className="vcg-header-info">
          <h2>
            Chaque section a un objectif spécifique pour orienter et informer la formulation de la politique publique ou
            sectorielle à venir
          </h2>
        </div>
      </div>
    </div>
  );
}

export function ValidationCadrageGuideContentStyles() {
  return (
    <style>{`
      .cg-inner.cg-inner--validation { max-width: 1300px; }
      .vcg-validation-panel { background: #fff; position: relative; width: 100%; }
      .vcg-header-row {
        display: flex;
        margin-bottom: 32px;
        padding-bottom: 24px;
        border-bottom: 1px solid #e2e8f0;
      }
      .vcg-header-main { display: flex; gap: 24px; flex: 1; max-width: 100%; }
      .vcg-icon-box {
        width: 80px; height: 80px; background: #eaf4eb; border-radius: 20px;
        display: flex; align-items: center; justify-content: center;
        flex-shrink: 0; color: #00402f;
      }
      .vcg-header-info h2 {
        font-size: 24px; font-weight: 700; color: #0f172a;
        margin: 0 0 16px; line-height: 1.35;
      }
      .vcg-header-info p { font-size: 15px; color: #64748b; line-height: 1.6; margin: 0; }
      .cg-inner--validation .vcs-wrapper,
      .cg-inner--validation .vcs2-container { overflow: visible; }
    `}</style>
  );
}
