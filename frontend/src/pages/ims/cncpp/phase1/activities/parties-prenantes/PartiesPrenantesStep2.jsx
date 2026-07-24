import React from "react";
import { Info, Target, Users, LayoutGrid, FileText, Settings, Star, MessageSquare, Handshake, CheckCircle2, Lightbulb, Building2 } from "lucide-react";

export default function PartiesPrenantesStep2() {
  return (
    <div className="pp-step2">
      <style>{`
        .pp-step2 {
          font-family: 'Inter', sans-serif;
        }

        /* TOP SECTION */
        .pp2-top-section {
          display: flex;
          gap: 32px;
          margin-bottom: 32px;
        }

        .pp2-intro-text {
          flex: 1;
          font-size: 13px;
          color: #475569;
          line-height: 1.6;
          margin: 0;
        }

        .pp2-cards-container {
          display: flex;
          gap: 16px;
          flex: 1.5;
        }

        .pp2-top-card {
          flex: 1;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          padding: 16px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .pp2-card-header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 700;
          color: #15803d;
          font-size: 13px;
        }

        .pp2-card-text {
          font-size: 12px;
          color: #475569;
          line-height: 1.5;
          margin: 0;
        }

        /* TABLE SECTION */
        .pp2-table-wrapper {
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          overflow: hidden;
          background: #ffffff;
          margin-bottom: 32px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }

        .pp2-table-title {
          background: #00402f;
          color: #ffffff;
          font-weight: 700;
          font-size: 14px;
          text-align: center;
          padding: 12px;
        }

        .pp2-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }

        .pp2-table th, .pp2-table td {
          border: 1px solid #e2e8f0;
          padding: 12px;
          text-align: center;
          vertical-align: middle;
        }

        .pp2-table th {
          background: #ffffff;
          font-weight: 700;
          color: #0f172a;
        }

        .pp2-table th .th-icon {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
        }
        
        .pp2-table th .th-icon svg {
          color: #15803d;
        }

        /* Colspans and specific columns */
        .pp2-col-desc {
          text-align: left !important;
          vertical-align: top !important;
          color: #475569;
          line-height: 1.5;
        }
        .pp2-col-desc ul {
          padding-left: 16px;
          margin: 8px 0 0 0;
        }
        .pp2-col-desc li {
          margin-bottom: 4px;
        }

        .bg-faible {
          background-color: #d1fae5;
          color: #064e3b;
          font-weight: 700;
        }

        .bg-moyenne {
          background-color: #a7f3d0;
          color: #064e3b;
          font-weight: 700;
        }

        .bg-forte {
          background-color: #6ee7b7;
          color: #064e3b;
          font-weight: 700;
        }

        .cat-cell {
          font-weight: 700;
          color: #0f172a;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          border: none !important;
          height: 100%;
          justify-content: center;
        }

        /* BON A SAVOIR */
        .pp2-alert {
          background: #fef9c3;
          border-radius: 8px;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .pp2-alert-icon {
          color: #ca8a04;
        }

        .pp2-alert-content h4 {
          margin: 0 0 4px 0;
          color: #854d0e;
          font-size: 13px;
          font-weight: 700;
        }

        .pp2-alert-content p {
          margin: 0;
          color: #a16207;
          font-size: 12px;
        }

        @media (max-width: 900px) {
          .pp2-top-section {
            flex-direction: column;
            gap: 20px;
          }

          .pp2-cards-container {
            flex-direction: column;
            width: 100%;
          }

          .pp2-top-card {
            width: 100%;
          }

          .pp2-table-wrapper {
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
            width: 100%;
            max-width: 100%;
          }

          .pp2-table {
            min-width: 640px;
          }

          .pp2-alert {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>

      <div className="pp2-top-section">
        <p className="pp2-intro-text">
          Ce modèle de fiche permet de structurer l'analyse des parties prenantes selon leur rôle, leurs contributions potentielles, leur niveau d'influence et la modalité d'implication la plus appropriée pour assurer le succès de la politique publique.
        </p>
        <div className="pp2-cards-container">
          <div className="pp2-top-card">
            <div className="pp2-card-header">
              <Target size={16} />
              Objectif
            </div>
            <p className="pp2-card-text">
              Assurer une compréhension partagée des rôles et attentes pour une implication efficace.
            </p>
          </div>
          <div className="pp2-top-card">
            <div className="pp2-card-header">
              <Info size={16} />
              Utilisation
            </div>
            <p className="pp2-card-text">
              Remplir chaque ligne pour identifier, analyser et planifier l'engagement des parties prenantes.
            </p>
          </div>
        </div>
      </div>

      <div className="pp2-table-wrapper">
        <div className="pp2-table-title">Matrice des parties prenantes – Politique ABC</div>
        <table className="pp2-table">
          <thead>
            <tr>
              <th rowSpan={2} style={{ width: '12%' }}>
                <div className="th-icon">
                  <LayoutGrid size={18} />
                  Catégorisation
                </div>
              </th>
              <th rowSpan={2} style={{ width: '12%' }}>
                <div className="th-icon">
                  <Users size={18} />
                  Nom de la partie prenante
                </div>
              </th>
              <th rowSpan={2} style={{ width: '15%' }}>
                <div className="th-icon">
                  <FileText size={18} />
                  Politiques publiques ou sectorielles portées par la partie prenante
                </div>
              </th>
              <th rowSpan={2} style={{ width: '25%' }}>
                <div className="th-icon">
                  <Settings size={18} />
                  Apports / contributions potentielles à la politique ou sectorielle
                </div>
              </th>
              <th rowSpan={2} style={{ width: '10%' }}>
                <div className="th-icon">
                  <Star size={18} fill="#facc15" color="#facc15" />
                  Criticité dans le succès de la politique publique / sectorielle
                </div>
              </th>
              <th colSpan={4} style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '8px' }}>
                Niveau / typologie d'implication
              </th>
            </tr>
            <tr>
              <th style={{ width: '6.5%' }}>
                <div className="th-icon">
                  <MessageSquare size={16} />
                  Informer
                </div>
              </th>
              <th style={{ width: '6.5%' }}>
                <div className="th-icon">
                  <Users size={16} />
                  Consulter
                </div>
              </th>
              <th style={{ width: '6.5%' }}>
                <div className="th-icon">
                  <Handshake size={16} />
                  Concerter
                </div>
              </th>
              <th style={{ width: '6.5%' }}>
                <div className="th-icon">
                  <Handshake size={16} /> {/* Slightly different icon if needed, Handshake is fine */}
                  Cocréer
                </div>
              </th>
            </tr>
          </thead>
          <tbody>
            {/* GROUP 1 */}
            <tr>
              <td rowSpan={3}>
                <div className="cat-cell">
                  <Users size={24} color="#15803d" />
                  Départements ministériels
                </div>
              </td>
              <td>Département min. 1</td>
              <td>Politique x, y, z</td>
              <td rowSpan={10} className="pp2-col-desc" style={{ verticalAlign: 'middle', background: '#ffffff' }}>
                <em>Décrire pour chaque acteur, comment ce dernier peut intervenir à la fois pendant l'élaboration et la mise en œuvre, selon une grille à 4 modalités d'interventions suivantes :</em>
                <ul>
                  <li><strong>Fourniture d'informations clés</strong> non publiques (données brutes, évidences empiriques)</li>
                  <li><strong>Validation / confirmation</strong> des informations ou hypothèses</li>
                  <li><strong>Contribution à travers le partage</strong> d'idées d'intervention, d'expérience</li>
                  <li><strong>Déploiement de projets</strong> / action concrètes sur le terrain</li>
                </ul>
              </td>
              <td className="bg-faible">Faible</td>
              <td rowSpan={10} colSpan={4} className="pp2-col-desc" style={{ verticalAlign: 'middle', background: '#ffffff' }}>
                <p style={{fontStyle: 'italic', marginBottom: '12px', marginTop: 0}}>Choisir la modalité d'implication appropriée selon l'importance de la partie pour réussir la politique</p>
                <ul>
                  <li><strong>Informer</strong> : partager des informations sur les choix effectués où les activités, etc.</li>
                  <li><strong>Consulter</strong> : demander ou confirmer des informations, collecter les perspectives de la partie</li>
                  <li><strong>Concerter</strong> : obtenir l'appui, la validation ou la participation ou l'engagement de la partie à faire quelque chose pour réaliser les objectifs de la politique</li>
                  <li><strong>Cocréer</strong> : développer et mettre en œuvre conjointement avec la partie prenante</li>
                </ul>
              </td>
            </tr>
            <tr>
              <td>Département min. 2</td>
              <td>Politique x, y, z</td>
              <td className="bg-faible">Faible</td>
            </tr>
            <tr>
              <td>Département min. n</td>
              <td>Politique x, y, z</td>
              <td className="bg-faible">Faible</td>
            </tr>

            {/* GROUP 2 */}
            <tr>
              <td rowSpan={3}>
                <div className="cat-cell">
                  <LayoutGrid size={24} color="#15803d" />
                  Entités non gouvernementales
                </div>
              </td>
              <td>EEP / Agence 1</td>
              <td>Politique x, y, z</td>
              <td className="bg-faible">Faible</td>
            </tr>
            <tr>
              <td>EEP / Agence 2</td>
              <td>Politique x, y, z</td>
              <td className="bg-moyenne">Moyenne</td>
            </tr>
            <tr>
              <td>EEP / Agence n</td>
              <td>Politique x, y, z</td>
              <td className="bg-moyenne">Moyenne</td>
            </tr>

            {/* GROUP 3 */}
            <tr>
              <td rowSpan={4}>
                <div className="cat-cell">
                  <Building2 size={24} color="#15803d" />
                  Entités non étatiques
                </div>
              </td>
              <td>Bénéficiaires</td>
              <td>Politique x, y, z</td>
              <td className="bg-moyenne">Moyenne</td>
            </tr>
            <tr>
              <td>Acteurs économiques</td>
              <td>Politique x, y, z</td>
              <td className="bg-forte">Forte</td>
            </tr>
            <tr>
              <td>OSC</td>
              <td>Politique x, y, z</td>
              <td className="bg-forte">Forte</td>
            </tr>
            <tr>
              <td>Organisations int'les</td>
              <td>Politique x, y, z</td>
              <td className="bg-forte">Forte</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="pp2-alert">
        <div className="pp2-alert-icon">
          <Lightbulb size={24} />
        </div>
        <div className="pp2-alert-content">
          <h4>Bon à savoir</h4>
          <p>Adapter le niveau d'implication selon l'importance de la partie prenante et les objectifs visés.</p>
        </div>
      </div>

    </div>
  );
}
