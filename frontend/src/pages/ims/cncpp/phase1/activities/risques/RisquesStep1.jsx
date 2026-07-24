import React from "react";
import { LayoutGrid, FileText, Eye, Landmark, TrendingUp, GitMerge, Settings, Building2, HandCoins, Leaf, Users } from "lucide-react";

export default function RisquesStep1() {
  return (
    <div className="r-step1">
      <style>{`
        .r-step1 {
          font-family: 'Inter', sans-serif;
        }

        .r-section {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          margin-bottom: 32px;
          overflow: hidden;
        }

        /* Section Header */
        .r-section-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 24px;
          border-bottom: 1px solid #e2e8f0;
          background: #ffffff;
        }

        .r-section-title-wrapper {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .r-section-badge {
          background: #00402f;
          color: #ffffff;
          padding: 6px 12px;
          border-radius: 6px;
          font-weight: 700;
          font-size: 14px;
        }

        .r-section-title {
          font-size: 16px;
          font-weight: 700;
          color: #0f172a;
          margin: 0;
        }

        .r-section-desc {
          background: #f8fafc;
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 12px;
          color: #475569;
          max-width: 45%;
          line-height: 1.5;
        }

        /* Table headers */
        .r-table-header {
          display: grid;
          grid-template-columns: 2fr 3fr 2.5fr;
          padding: 16px 24px;
          border-bottom: 1px solid #e2e8f0;
          background: #fafafa;
        }

        .r-th {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 700;
          color: #15803d;
        }

        /* Table rows */
        .r-row {
          display: grid;
          grid-template-columns: 2fr 3fr 2.5fr;
          padding: 24px;
          border-bottom: 1px solid #e2e8f0;
          gap: 24px;
        }
        
        .r-row:last-child {
          border-bottom: none;
        }

        .r-col-cat {
          display: flex;
          align-items: flex-start;
          gap: 16px;
        }

        .r-cat-icon {
          width: 40px;
          height: 40px;
          background: #eaf4eb;
          border: 1px solid #15803d;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #15803d;
          flex-shrink: 0;
        }

        .r-cat-text {
          font-size: 13px;
          font-weight: 700;
          color: #00402f;
          padding-top: 10px;
          line-height: 1.4;
        }

        .r-col-def {
          font-size: 12px;
          color: #475569;
          line-height: 1.6;
        }

        .r-col-vig {
          font-size: 12px;
          color: #475569;
          line-height: 1.6;
        }

        .r-col-def strong, .r-col-vig strong {
          color: #0f172a;
        }

        @media (max-width: 1024px) {
          .r-section-header {
            flex-direction: column;
            align-items: stretch;
            gap: 16px;
          }

          .r-section-desc {
            max-width: 100%;
          }

          .r-table-header {
            display: none;
          }

          .r-row {
            grid-template-columns: 1fr;
            gap: 16px;
            padding: 20px 16px;
          }

          .r-col-cat {
            padding-bottom: 8px;
            border-bottom: 1px solid #e2e8f0;
          }

          .r-col-def::before {
            content: "Définitions";
            display: block;
            font-size: 11px;
            font-weight: 700;
            color: #15803d;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            margin-bottom: 6px;
          }

          .r-col-vig::before {
            content: "Points de vigilance";
            display: block;
            font-size: 11px;
            font-weight: 700;
            color: #15803d;
            text-transform: uppercase;
            letter-spacing: 0.04em;
            margin-bottom: 6px;
          }
        }

        @media (max-width: 640px) {
          .r-section-title {
            font-size: 15px;
          }

          .r-cat-text {
            padding-top: 0;
          }
        }

      `}</style>

      {/* SECTION 1 */}
      <div className="r-section">

        <div className="r-table-header">
          <div className="r-th"><LayoutGrid size={16} /> Catégories des risques</div>
          <div className="r-th"><FileText size={16} /> Définitions des risques et éléments à évaluer</div>
          <div className="r-th"><Eye size={16} /> Points de vigilance</div>
        </div>

        {/* Row 1 */}
        <div className="r-row">
          <div className="r-col-cat">
            <div className="r-cat-icon"><Landmark size={20} /></div>
            <div className="r-cat-text">1. Politique et gouvernance</div>
          </div>
          <div className="r-col-def">
            <strong>Risques politiques : </strong>changement de gouvernement, élections, faiblesse de l'engagement politique, blocages législatifs ou financiers.<br/><br/>
            <strong>Risques de gouvernance : </strong>faible transparence, responsabilité ou participation, présence de corruption ou pratiques non éthiques.
          </div>
          <div className="r-col-vig">
            Vérifier si la politique <strong>menace des intérêts puissants</strong> ou repose sur des <strong>décisions politiques</strong> <strong>incertaines ou contestées.</strong>
          </div>
        </div>

        {/* Row 2 */}
        <div className="r-row">
          <div className="r-col-cat">
            <div className="r-cat-icon"><TrendingUp size={20} /></div>
            <div className="r-cat-text">2. Macroéconomique</div>
          </div>
          <div className="r-col-def">
            Risques liés à l'économie pouvant affecter la réussite d'une politique publique, ayant pour cause des <strong>politiques économiques, chocs internes/externes, vulnérabilité</strong> du pays.
          </div>
          <div className="r-col-vig">
            Évaluer si la politique risque <strong>d'aggraver les déséquilibres</strong> macroéconomiques existants (ex. dette, inflation).
          </div>
        </div>

        {/* Row 3 */}
        <div className="r-row">
          <div className="r-col-cat">
            <div className="r-cat-icon"><GitMerge size={20} /></div>
            <div className="r-cat-text">3. Autres politiques et fonctionnement ministériel</div>
          </div>
          <div className="r-col-def">
            Risques liés à des politiques publiques ou sectorielles <strong>existantes mal alignées, </strong><strong>instables ou sous-financées</strong> pouvant <strong>compromettre la cohérence ou l'efficacité</strong> de la nouvelle politique publique.
          </div>
          <div className="r-col-vig">
            Prêter attention aux <strong>effets négatifs sur d'autres projets</strong> ou objectifs existants.
          </div>
        </div>

        {/* Row 4 */}
        <div className="r-row">
          <div className="r-col-cat">
            <div className="r-cat-icon"><Settings size={20} /></div>
            <div className="r-cat-text">4. Conception technique</div>
          </div>
          <div className="r-col-def">
            Solidité de la justification économique et des analyses préalables, <strong>qualité technique </strong><strong>et complexité de la conception</strong>, nombre de composantes et souplesse du design de la politique, pertinence du cadre de dépenses publiques et des indicateurs retenus, conception des actions préalables.
          </div>
          <div className="r-col-vig">
            Surveiller les effets imprévus dus à un <strong>manque de flexibilité</strong> ou à une <strong>mauvaise calibration technique</strong> dès l'élaboration.
          </div>
        </div>

        {/* Row 5 */}
        <div className="r-row">
          <div className="r-col-cat">
            <div className="r-cat-icon"><Building2 size={20} /></div>
            <div className="r-cat-text">5. Capacité institutionnelle de mise en œuvre et de durabilité</div>
          </div>
          <div className="r-col-def">
            Risques liés à <strong>l'insuffisance des ressources humaines, financières ou organisationnelles</strong> pour concevoir, exécuter et pérenniser la politique publique.
          </div>
          <div className="r-col-vig">
            Vérifier la <strong>capacité réelle des institutions</strong> dès la conception à suivre et maintenir les résultats visés.
          </div>
        </div>

        {/* Row 6 */}
        <div className="r-row">
          <div className="r-col-cat">
            <div className="r-cat-icon"><HandCoins size={20} /></div>
            <div className="r-cat-text">6. Gestion budgétaire</div>
          </div>
          <div className="r-col-def">
            Risques de <strong>planification ou d'exécution budgétaire déficiente</strong> affectant la formulation, la programmation ou le financement de la politique.
          </div>
          <div className="r-col-vig">
            Prêter attention aux <strong>processus trop complexes ou peu transparents</strong> qui ralentissent l'élaboration ou l'exécution.
          </div>
        </div>

        {/* Row 7 */}
        <div className="r-row">
          <div className="r-col-cat">
            <div className="r-cat-icon"><Leaf size={20} /></div>
            <div className="r-cat-text">7. Environnement et social</div>
          </div>
          <div className="r-col-def">
            Risques environnementaux ou sociaux (exogènes ou générés) pouvant nuire à la <strong>pertinence, l'acceptabilité ou la durabilité</strong> de la politique publique.
          </div>
          <div className="r-col-vig">
            Surveiller les <strong>effets cumulatifs ou différés</strong>, souvent négligés dès les premières phases de conception.
          </div>
        </div>

        {/* Row 8 */}
        <div className="r-row">
          <div className="r-col-cat">
            <div className="r-cat-icon"><Users size={20} /></div>
            <div className="r-cat-text">8. Parties prenantes</div>
          </div>
          <div className="r-col-def">
            Risques liés à <strong>l'opposition ou l'incompréhension d'acteurs influents</strong>, pouvant bloquer ou orienter la conception ou la mise en œuvre de la politique.
          </div>
          <div className="r-col-vig">
            Identifier tôt les <strong>acteurs critiques</strong> susceptibles de mobiliser l'opinion ou d'influencer sur les choix politiques.
          </div>
        </div>
      </div>

    </div>
  );
}
