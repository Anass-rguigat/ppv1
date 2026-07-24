import React from "react";
import { Target, Layout, ShieldAlert, BarChart3, Clock, Users, Search } from "lucide-react";

/** Contenu pédagogique étape 1 — cartographie des interdépendances (styles fournis par le parent). */
export default function InterdependancesStep1() {
  return (
    <>
      <div className="objectifs-card">
        <div className="card-header-green">
          <Target size={20} />
          <h3>Objectifs de la cartographie</h3>
        </div>
        <div className="card-body">
          <p className="intro-text">
            La matrice d&apos;interdépendance permet d&apos;exposer les synergies et les contradictions potentielles qui
            pourraient affecter la cohérence de l&apos;action des acteurs publics :
          </p>
          <div className="goal-item">
            <div className="goal-icon">
              <Layout size={20} />
            </div>
            <div className="goal-content">
              <h4>Optimisation des synergies :</h4>
              <p>
                Repère les opportunités où des politiques peuvent se renforcer mutuellement, maximisant l&apos;efficacité
                des actions publiques.
              </p>
            </div>
          </div>
          <div className="goal-item">
            <div className="goal-icon">
              <ShieldAlert size={20} />
            </div>
            <div className="goal-content">
              <h4>Prévention des chevauchements et conflits d&apos;objectifs :</h4>
              <p>
                Anticipe les contradictions entre politiques qui pourraient nuire à leur efficacité ou générer des
                résultats opposés.
              </p>
            </div>
          </div>
          <div className="goal-item">
            <div className="goal-icon">
              <BarChart3 size={20} />
            </div>
            <div className="goal-content">
              <h4>Gestion efficace des ressources :</h4>
              <p>
                Évite les redondances dans l&apos;allocation des ressources humaines et financières, assurant un usage
                optimal.
              </p>
            </div>
          </div>
          <div className="goal-item">
            <div className="goal-icon">
              <Clock size={20} />
            </div>
            <div className="goal-content">
              <h4>Coordination temporelle :</h4>
              <p>
                Aligne les calendriers et phasages des différentes politiques pour éviter des retards ou conflits dans
                leur mise en œuvre.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="structure-card">
        <div className="structure-title-row">
          <Layout size={20} color="#00402f" />
          <h3>Structure de la cartographie</h3>
        </div>
        <div className="structure-section">
          <div className="vertical-label">Cadrage</div>
          <div className="matrix-preview">
            <div className="matrix-header">
              <div />
              <div>PP.S1</div>
              <div>PP.S2</div>
              <div>PP.S3</div>
              <div>...</div>
            </div>
            <div className="matrix-row">
              <div style={{ fontWeight: 700, color: "#475569", background: "#f1f5f9" }}>Objectifs</div>
              <div className="cell-red-light">xx</div>
              <div className="cell-green-light">xx</div>
              <div className="cell-xx">xx</div>
              <div className="cell-xx">xx</div>
            </div>
          </div>
          <div className="side-info-card">
            <BarChart3 size={24} color="#00402f" />
            <h5>
              Analyse des inter-dépendances au niveau de la <span>gouvernance</span>
            </h5>
          </div>
        </div>

        <div className="structure-section">
          <div className="vertical-label" style={{ background: "#064e3b" }}>
            Élaboration
          </div>
          <div className="matrix-preview">
            <div className="matrix-header">
              <div />
              <div>PP.S1</div>
              <div>PP.S2</div>
              <div>PP.S3</div>
              <div>...</div>
            </div>
            <div className="matrix-row">
              <div style={{ fontWeight: 700, color: "#475569", background: "#f1f5f9" }}>Objectifs</div>
              <div className="cell-red-dark">xx</div>
              <div className="cell-green-dark">xx</div>
              <div className="cell-red-light">xx</div>
              <div className="cell-yellow">xx</div>
            </div>
            <div className="matrix-row">
              <div style={{ fontWeight: 700, color: "#475569", background: "#f1f5f9" }}>Temporalité</div>
              <div className="cell-green-dark">xx</div>
              <div className="cell-yellow">xx</div>
              <div className="cell-xx">xx</div>
              <div className="cell-green-dark">xx</div>
            </div>
            <div className="matrix-row">
              <div style={{ fontWeight: 700, color: "#475569", background: "#f1f5f9" }}>Moyen</div>
              <div className="cell-red-light">xx</div>
              <div className="cell-xx">xx</div>
              <div className="cell-red-light">xx</div>
              <div className="cell-xx">xx</div>
            </div>
          </div>
          <div className="side-info-card">
            <Users size={24} color="#16a34a" />
            <h5>
              Analyse des inter-dépendances détaillée, sur les <span>modalités de collaboration</span>
            </h5>
          </div>
        </div>

        <div className="legend-grid">
          <div className="legend-item">
            <div className="legend-box" style={{ background: "#15803d" }} />
            Synergie forte
          </div>
          <div className="legend-item">
            <div className="legend-box" style={{ background: "#dcfce7" }} />
            Synergie
          </div>
          <div className="legend-item">
            <div className="legend-box" style={{ background: "#facc15" }} />
            Ambiguïté
          </div>
          <div className="legend-item">
            <div className="legend-box" style={{ background: "#b91c1c" }} />
            Conflit
          </div>
          <div className="legend-item">
            <div className="legend-box" style={{ background: "#fecaca" }} />
            Chevauchement
          </div>
          <div className="legend-item">
            <div className="legend-box" style={{ background: "#f2f2f2" }} />
            Neutralité
          </div>
        </div>

        <div className="info-alert-box">
          <Search size={24} color="#16a34a" />
          <div className="info-alert-text">
            Les interdépendances entre la politique potentielle et les politiques existantes seront{" "}
            <em>catégorisées par l&apos;incidence et les domaines départementaux d&apos;incidence</em>
          </div>
        </div>
      </div>
    </>
  );
}

