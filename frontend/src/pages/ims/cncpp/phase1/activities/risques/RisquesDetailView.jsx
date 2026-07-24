import React, { useEffect, useMemo, useState } from "react";
import { ShieldAlert } from "lucide-react";
import {
  cncppRisquesToMatrixPreview,
  cncppRisquesToTableRows,
} from "../../../../../../ims/cncppMatrixAdapters";
import { mergePolicyMeta } from "../_shared/phase1DetailViewPrimitives";
import {
  CncppVerifyRow,
  CncppVerifySection,
  CncppVerifyView,
} from "../_shared/CncppVerifyViewComponents";
import PolitiquePubliquePolicyDetailView from "../politiques-publiques/PolitiquePubliquePolicyDetailView";
import { resolveIntitulePolitique } from "../policyMetaConstants";
import {
  LABELS,
  Matrix3D,
  RISK_TEXTS,
  RisksSidebar,
} from "../../../../../public/outils/matrice-risques/MatriceRisques";
import "../../../../observatoire/obsRiskPreviewModal.css";

const TABLE_LEVELS = ["Faible", "Modéré", "Substantiel", "Élevé"];

function normalizeRisques(payload) {
  const rows = payload?.risques;
  if (!Array.isArray(rows) || rows.length === 0) {
    return [{ id: "r0", categorie: "", coteImpact: "", probabilite: "", descriptionPolitique: "" }];
  }
  return rows;
}

/**
 * @param {{ payload: object, omitPolicyHero?: boolean, politiqueShowHeader?: boolean }} props
 */
export default function RisquesDetailView({
  payload,
  omitPolicyHero = false,
  politiqueShowHeader = true,
}) {
  const pm = useMemo(() => mergePolicyMeta(payload), [payload]);
  const risques = useMemo(() => normalizeRisques(payload), [payload]);
  const pol = payload?.politique;
  const displayTitle =
    String(pol?.title ?? "").trim() ||
    String(resolveIntitulePolitique(pm) || pm.intitulePolitique || "").trim() ||
    "Politique non renseignée";

  const matrixData = useMemo(() => cncppRisquesToMatrixPreview(payload), [payload]);
  const risks = matrixData?.risks || [];
  const tableRisks = useMemo(() => cncppRisquesToTableRows(payload), [payload]);
  const [selectedId, setSelectedId] = useState(null);
  const [activeTab, setActiveTab] = useState("3d");

  useEffect(() => {
    const pool = activeTab === "table" ? tableRisks : risks;
    if (!pool.some((r) => r.id === selectedId)) {
      setSelectedId(pool[0]?.id || risks[0]?.id || tableRisks[0]?.id || null);
    }
  }, [risks, tableRisks, selectedId, activeTab]);

  const showPolitique = !omitPolicyHero;
  const showPublicPreview = risks.length > 0 || tableRisks.length > 0;

  return (
    <CncppVerifyView>
      {showPolitique ? (
        <div className="pp-verify-politique">
          <PolitiquePubliquePolicyDetailView
            policyMeta={pm}
            title={displayTitle}
            showHeader={politiqueShowHeader}
          />
        </div>
      ) : null}

      <p className="pp-verify-summary">
        <strong>{risques.length}</strong> risque{risques.length > 1 ? "s" : ""} documenté
        {risques.length > 1 ? "s" : ""}
      </p>

      {showPublicPreview ? (
        <div className="cncpp-rsk-public-layout">
          <div className="cncpp-rsk-tabs">
            {[
              { id: "3d", label: "Vue" },
              { id: "table", label: "Tableau récapitulatif" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                className={`cncpp-rsk-tab${activeTab === t.id ? " is-active" : ""}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {activeTab === "3d" ? (
            risks.length > 0 ? (
              <div className="cncpp-rsk-view-grid">
                <div className="cncpp-rsk-matrix-preview">
                  <Matrix3D risks={risks} selectedId={selectedId} onSelect={setSelectedId} />
                </div>
                <div className="cncpp-rsk-sidebar">
                  <RisksSidebar
                    risks={risks}
                    selectedId={selectedId}
                    policyTitle={displayTitle}
                    showLevelCards={false}
                  />
                </div>
              </div>
            ) : (
              <p className="pp-verify-summary">Aucun risque positionné sur la matrice (impact et probabilité requis).</p>
            )
          ) : (
            <div className="cncpp-rsk-table-wrap">
              <div className="cncpp-rsk-table-head">
                LISTE DES RISQUES IDENTIFIÉS ({tableRisks.length})
              </div>
              <div className="cncpp-rsk-table-scroll">
                <table className="cncpp-rsk-table">
                  <thead>
                    <tr>
                      <th className="is-left">Risque</th>
                      <th>Faible (F)</th>
                      <th>Modéré (M)</th>
                      <th>Substantiel (S)</th>
                      <th>Élevé (E)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tableRisks.map((r) => {
                      const isSel = selectedId === r.id;
                      const textBucket = RISK_TEXTS?.[r.templateKey || r.id] || {};
                      return (
                        <tr
                          key={r.id}
                          className={isSel ? "is-selected" : undefined}
                          onClick={() => setSelectedId(r.id)}
                        >
                          <td className="is-title">
                            <strong>{r.title}</strong>
                          </td>
                          {TABLE_LEVELS.map((level) => {
                            const items = textBucket[level] || [];
                            return (
                              <td key={`${r.id}-${level}`}>
                                {items.length > 0 ? (
                                  <ul>
                                    {items.map((t) => (
                                      <li key={t}>{t}</li>
                                    ))}
                                  </ul>
                                ) : (
                                  <span className="cncpp-rsk-empty">—</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : null}

      <div className="pp-verify-sections">
        {risques.map((r, index) => (
          <CncppVerifySection key={String(r.id ?? index)} icon={ShieldAlert} title={`Risque ${index + 1}`}>
            <CncppVerifyRow label="Catégorie du risque" value={r.categorie || r.title} />
            <CncppVerifyRow label="Cote d'impact du risque" value={r.coteImpact || LABELS[r.impact]} />
            <CncppVerifyRow
              label="Probabilité de survenance du risque"
              value={r.probabilite || LABELS[r.probability]}
            />
            <CncppVerifyRow
              label="Description du risque dans le cadre de la politique"
              value={r.descriptionPolitique || r.description}
            />
          </CncppVerifySection>
        ))}
      </div>

      <style>{`
        .cncpp-rsk-public-layout {
          margin: 0 0 20px;
          display: grid;
          gap: 12px;
        }
        .cncpp-rsk-tabs {
          display: flex;
          gap: 4px;
          width: fit-content;
          padding: 4px;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          background: #fff;
        }
        .cncpp-rsk-tab {
          border: none;
          background: transparent;
          color: #64748b;
          border-radius: 8px;
          padding: 8px 16px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
        }
        .cncpp-rsk-tab.is-active {
          background: #1e293b;
          color: #fff;
        }
        .cncpp-rsk-view-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(280px, 360px);
          gap: 16px;
          align-items: start;
        }
        .cncpp-rsk-matrix-preview {
          padding: 12px 8px 20px;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          background: #f8fafc;
          overflow: auto;
          min-width: 0;
        }
        .cncpp-rsk-sidebar { min-width: 0; }
        .cncpp-rsk-table-wrap {
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          background: #fff;
          overflow: hidden;
          box-shadow: 0 4px 24px rgba(0,0,0,0.06);
        }
        .cncpp-rsk-table-head {
          padding: 14px 20px;
          border-bottom: 1px solid #f1f5f9;
          background: #fafbfc;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #1e293b;
        }
        .cncpp-rsk-table-scroll { overflow: auto; }
        .cncpp-rsk-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 780px;
          font-size: 13px;
        }
        .cncpp-rsk-table th {
          padding: 12px 16px;
          text-align: center;
          font-size: 11px;
          font-weight: 800;
          color: #0f172a;
          border-bottom: 1px solid #e2e8f0;
          border-right: 1px solid #e2e8f0;
          white-space: nowrap;
          background: #fff;
        }
        .cncpp-rsk-table th.is-left { text-align: left; }
        .cncpp-rsk-table th:last-child { border-right: none; }
        .cncpp-rsk-table td {
          padding: 12px 16px;
          border-bottom: 1px solid #e2e8f0;
          border-right: 1px solid #e2e8f0;
          vertical-align: top;
          color: #334155;
        }
        .cncpp-rsk-table td:last-child { border-right: none; }
        .cncpp-rsk-table td.is-title {
          font-weight: 800;
          color: #1e293b;
        }
        .cncpp-rsk-table tr { cursor: pointer; }
        .cncpp-rsk-table tr.is-selected,
        .cncpp-rsk-table tr:hover { background: #f8fafc; }
        .cncpp-rsk-table ul {
          margin: 0;
          padding-left: 16px;
          text-align: left;
          color: #334155;
          font-size: 12.5px;
          line-height: 1.55;
        }
        .cncpp-rsk-fallback-desc {
          margin: 0;
          font-size: 12.5px;
          line-height: 1.55;
          color: #334155;
        }
        .cncpp-rsk-empty { color: #94a3b8; }
        @media (max-width: 980px) {
          .cncpp-rsk-view-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </CncppVerifyView>
  );
}
