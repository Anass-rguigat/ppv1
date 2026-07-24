import React from "react";
import { CheckCircle2, AlertCircle, AlertTriangle, ShieldAlert, Landmark, TrendingUp, Users, Lightbulb, Settings, Building2, HandCoins, Leaf } from "lucide-react";

export default function RisquesStep2() {
  return (
    <div className="r-step2">
      <style>{`
        .r-step2 {
          font-family: 'Inter', sans-serif;
        }

        .r2-table-container {
          background: #ffffff;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 24px;
        }



        .r2-grid {
          display: grid;
          grid-template-columns: 200px 1fr 1fr 1fr 1fr;
          gap: 0;
          border: 1px solid #e2e8f0;
        }

        /* Headers */
        .r2-header {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 16px;
          font-weight: 700;
          font-size: 14px;
          color: #ffffff;
        }

        .r2-h-faible { background: #86efac; color: #064e3b; }
        .r2-h-modere { background: #fde047; color: #854d0e; }
        .r2-h-substantiel { background: #fbbf24; color: #78350f; }
        .r2-h-eleve { background: #ef4444; color: #ffffff; }

        /* Left Column (Categories) */
        .r2-cat-box {
          background: #00402f;
          color: #ffffff;
          padding: 24px 16px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          gap: 12px;
          font-size: 13px;
          font-weight: 700;
          height: 100%;
          border-bottom: 1px dashed #cbd5e1;
        }

        /* Cells */
        .r2-cell {
          background: #fafafa;
          padding: 16px;
          font-size: 12px;
          color: #334155;
          line-height: 1.6;
          border-bottom: 1px dashed #cbd5e1;
          border-right: 1px dashed #cbd5e1;
        }

        .r2-cell ul {
          margin: 0;
          padding-left: 16px;
          list-style-type: disc;
        }

        .r2-cell li {
          margin-bottom: 8px;
        }
        .r2-cell li:last-child {
          margin-bottom: 0;
        }

        .r2-cell-faible { background: #f0fdf4; }
        .r2-cell-modere { background: #fefce8; }
        .r2-cell-substantiel { background: #fffbeb; }
        .r2-cell-eleve { background: #fef2f2; border-right: none; }

        /* BON A SAVOIR */
        .r2-alert {
          background: #f0fdf4;
          border-radius: 8px;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          border: 1px solid #bbf7d0;
        }

        .r2-alert-icon {
          color: #16a34a;
        }

        .r2-alert-content h4 {
          margin: 0 0 4px 0;
          color: #166534;
          font-size: 13px;
          font-weight: 700;
        }

        .r2-alert-content p {
          margin: 0;
          color: #15803d;
          font-size: 12px;
        }

        @media (max-width: 900px) {
          .r2-table-container {
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            width: 100%;
            max-width: 100%;
          }

          .r2-grid {
            min-width: 600px;
          }

          .r2-alert {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      <div className="r2-table-container">
        
        <div className="r2-grid">
          {/* Header Row */}
          <div></div> {/* Empty top-left corner */}
          <div className="r2-header r2-h-faible">
            <CheckCircle2 size={18} /> Faible (F)
          </div>
          <div className="r2-header r2-h-modere">
            <AlertCircle size={18} /> Modéré (M)
          </div>
          <div className="r2-header r2-h-substantiel">
            <AlertTriangle size={18} /> Substantiel (S)
          </div>
          <div className="r2-header r2-h-eleve">
            <ShieldAlert size={18} /> Élevé (E)
          </div>

          {/* Row 1 */}
          <div className="r2-cat-box">
            <Landmark size={32} strokeWidth={1.5} />
            1. Politique et gouvernance
          </div>
          <div className="r2-cell r2-cell-faible">
            <ul>
              <li>stabilité politique solide</li>
              <li>gouvernance transparente et éthique</li>
              <li>lois anticorruption en place</li>
              <li>aucun risque politique notable</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-modere">
            <ul>
              <li>contexte globalement stable</li>
              <li>priorités claires et soutenues</li>
              <li>peu de risque de blocage politique</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-substantiel">
            <ul>
              <li>contexte instable ou post-conflit partiellement stabilisé</li>
              <li>priorités floues</li>
              <li>lois partiellement appliquées</li>
              <li>décisions politiques vulnérables aux revirements</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-eleve">
            <ul>
              <li>forte instabilité politique ou gouvernance fragile</li>
              <li>décisions clés non prises ou contestées</li>
              <li>corruption endémique</li>
              <li>la politique publique menace des intérêts puissants</li>
            </ul>
          </div>

          {/* Row 2 */}
          <div className="r2-cat-box">
            <TrendingUp size={32} strokeWidth={1.5} />
            2. Macro-économique
          </div>
          <div className="r2-cell r2-cell-faible">
            <ul>
              <li>gestion macroéconomique solide</li>
              <li>environnement favorable</li>
              <li>aucun risque significatif pour la politique publique</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-modere">
            <ul>
              <li>environnement macro généralement stable avec quelques vulnérabilités</li>
              <li>effets limités mais à surveiller</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-substantiel">
            <ul>
              <li>politiques fragiles et dette élevée</li>
              <li>mesures gouvernementales incertaines</li>
              <li>risque notable d'impact négatif sur les résultats attendus</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-eleve">
            <ul>
              <li>déséquilibres macroéconomiques notables</li>
              <li>institutions faibles</li>
              <li>inflation et instabilité élevées</li>
              <li>graves menaces pour les objectifs de la politique publique</li>
            </ul>
          </div>

          {/* Row 3 */}
          <div className="r2-cat-box">
            <Users size={32} strokeWidth={1.5} />
            3. Autres politiques et stratégies et politiques ministérielles
          </div>
          <div className="r2-cell r2-cell-faible">
            <ul>
              <li>politiques solides, bien alignées, fondées sur des données probantes, avec financement stable et gouvernance efficace</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-modere">
            <ul>
              <li>politiques globalement adéquates et viables</li>
              <li>quelques faiblesses de gouvernance ou de financement mais risques limités</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-substantiel">
            <ul>
              <li>stratégies floues</li>
              <li>financement incertain ou insuffisant</li>
              <li>faible cohérence avec les objectifs nationaux</li>
              <li>risques financiers à court terme</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-eleve">
            <ul>
              <li>politiques sectorielles inadaptées, non financées, mal alignées avec les priorités nationales</li>
              <li>gouvernance sectorielle faible</li>
            </ul>
          </div>

          {/* Row 4 */}
          <div className="r2-cat-box">
            <Settings size={32} strokeWidth={1.5} />
            4. Conception technique
          </div>
          <div className="r2-cell r2-cell-faible">
            <ul>
              <li>conception simple, bien fondée, maîtrisée par les acteurs</li>
              <li>hypothèses réalistes et bien ajustées</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-modere">
            <ul>
              <li>conception globalement solide, appuyée par des analyses suffisantes</li>
              <li>quelques limites techniques ou de calibrage</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-substantiel">
            <ul>
              <li>complexité notable, analyses limitées, recours à des approches peu éprouvées</li>
              <li>dépendance à des facteurs externes</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-eleve">
            <ul>
              <li>conception très complexe, mal étayée, basée sur des technologies non maîtrisées</li>
              <li>hypothèses de coût/temps irréalistes</li>
            </ul>
          </div>

          {/* Row 5 */}
          <div className="r2-cat-box">
            <Building2 size={32} strokeWidth={1.5} />
            5. Capacité institutionnelle de mise en œuvre et de durabilité
          </div>
          <div className="r2-cell r2-cell-faible">
            <ul>
              <li>capacité solide</li>
              <li>systèmes bien rodés</li>
              <li>supervision efficace</li>
              <li>forte probabilité de durabilité des résultats</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-modere">
            <ul>
              <li>capacité généralement adéquate mais avec quelques lourdeurs administratives ou retards</li>
              <li>durabilité globalement assurée</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-substantiel">
            <ul>
              <li>capacité limitée</li>
              <li>systèmes peu utilisés</li>
              <li>coordination faible</li>
              <li>risques modérés de fraude et d'inefficacité</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-eleve">
            <ul>
              <li>faible capacité</li>
              <li>absence de contrôle</li>
              <li>forte corruption</li>
              <li>risque sévère sur la mise en œuvre et la durabilité</li>
            </ul>
          </div>

          {/* Row 6 */}
          <div className="r2-cat-box">
            <HandCoins size={32} strokeWidth={1.5} />
            6. Gestion budgétaire
          </div>
          <div className="r2-cell r2-cell-faible">
            <ul>
              <li>processus budgétaire robuste et prévisible</li>
              <li>contrôles efficaces</li>
              <li>conformité élevée</li>
              <li>audits et rapports produits en temps utile</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-modere">
            <ul>
              <li>quelques retards et lacunes dans le contrôle budgétaire</li>
              <li>respect global des règles et gestion partiellement fiable</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-substantiel">
            <ul>
              <li>failles importantes : retards budgétaires, faibles contrôles, rapports tardifs, faible responsabilisation, règles souvent contournées</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-eleve">
            <ul>
              <li>environnement budgétaire très faible</li>
              <li>retards chroniques</li>
              <li>fonds imprévisibles</li>
              <li>contrôles inexistants</li>
              <li>forte corruption et dérives fréquentes</li>
            </ul>
          </div>

          {/* Row 7 */}
          <div className="r2-cat-box">
            <Leaf size={32} strokeWidth={1.5} />
            7. Environnement et social
          </div>
          <div className="r2-cell r2-cell-faible">
            <ul>
              <li>très peu ou pas de risques environnementaux ou sociaux</li>
              <li>empreinte limitée, sans effets négatifs attendus</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-modere">
            <ul>
              <li>risques présents mais modérés et bien connus</li>
              <li>effets limités et gérables, hors zones sensibles</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-substantiel">
            <ul>
              <li>risques notables mais plus ciblés</li>
              <li>impacts environnementaux ou sociaux possibles sur zones sensibles ou groupes vulnérables</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-eleve">
            <ul>
              <li>risques climatiques, environnementaux ou sociaux graves, multiples et incontrôlables</li>
              <li>impacts forts sur populations vulnérables et stabilité sociale</li>
            </ul>
          </div>

          {/* Row 8 */}
          <div className="r2-cat-box">
            <Users size={32} strokeWidth={1.5} />
            8. Parties prenantes
          </div>
          <div className="r2-cell r2-cell-faible">
            <ul>
              <li>large soutien des parties prenantes</li>
              <li>très peu d'opposition</li>
              <li>coordination efficace entre les acteurs</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-modere">
            <ul>
              <li>quelques opposants peu influents</li>
              <li>objectifs globalement bien perçus</li>
              <li>soutiens majoritaires mais quelques tensions</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-substantiel">
            <ul>
              <li>opposition significative de certains groupes influents</li>
              <li>objectifs mal compris</li>
              <li>chevauchements avec des bailleurs et autres ministères</li>
            </ul>
          </div>
          <div className="r2-cell r2-cell-eleve">
            <ul>
              <li>forte opposition bien organisée, soutenue publiquement</li>
              <li>risques élevés de blocage ou d'impact négatif sur la politique publique</li>
            </ul>
          </div>

        </div>
      </div>

      <div className="r2-alert">
        <div className="r2-alert-icon">
          <Lightbulb size={24} />
        </div>
        <div className="r2-alert-content">
          <h4>Bon à savoir</h4>
          <p>L'évaluation doit être documentée, justifiée et revue régulièrement tout au long du cycle de vie de la politique publique.</p>
        </div>
      </div>

    </div>
  );
}
