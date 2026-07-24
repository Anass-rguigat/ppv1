import React, { useMemo, useState } from "react";
import { BookOpen, Globe, Info, Layers, Shield, Target, Users } from "lucide-react";
import { cncppPartiesToStakeholderPreview } from "../../../../../../ims/cncppMatrixAdapters";
import { mergePolicyMeta } from "../_shared/phase1DetailViewPrimitives";
import {
  CncppVerifyRow,
  CncppVerifySection,
  CncppVerifyView,
} from "../_shared/CncppVerifyViewComponents";
import PolitiquePubliquePolicyDetailView from "../politiques-publiques/PolitiquePubliquePolicyDetailView";
import { resolveIntitulePolitique } from "../policyMetaConstants";
import StakeholderRadialChart from "../../../../observatoire/StakeholderRadialChart";
import "../../../../observatoire/obsStakeholderPreviewModal.css";

const RING_COLORS = {
  center: "#0f172a",
  ring1: "#1e40af",
  ring2: "#3b82f6",
  ring3: "#93c5fd",
  ring4: "#f1f5f9",
};

const INTERVENTION_LEVELS = [
  { id: "center", label: "Politique publique", sublabel: "Objet d'analyse", color: RING_COLORS.center },
  { id: "1", label: "Cocréer", sublabel: "Partenariat direct", color: RING_COLORS.ring1 },
  { id: "2", label: "Concerter", sublabel: "Consultation active", color: RING_COLORS.ring2 },
  { id: "3", label: "Consulter", sublabel: "Collecte d'informations", color: RING_COLORS.ring3 },
  { id: "4", label: "Informer", sublabel: "Information unilatérale", color: RING_COLORS.ring4 },
];

const GUIDE_STEPS = [
  { icon: Target, label: "Centre", desc: "La politique publique sélectionnée — cœur stratégique de l'analyse" },
  { icon: Shield, label: "Cocréer", desc: "Développer et mettre en œuvre conjointement avec la partie prenante." },
  {
    icon: Layers,
    label: "Concerter",
    desc: "Obtenir l'appui, la validation ou la participation ou l'engagement de la partie à faire quelque chose pour réaliser les objectifs de la politique.",
  },
  {
    icon: Users,
    label: "Consulter",
    desc: "Demander ou confirmer des informations, collecter les perspectives de la partie.",
  },
  {
    icon: Globe,
    label: "Informer",
    desc: "Partager des informations sur les choix effectués ou les activités, etc.",
  },
];

function normalizeParties(payload) {
  const rows = payload?.parties;
  if (!Array.isArray(rows) || rows.length === 0) {
    return [{ id: "p0", nom: "", categorie: "", contributions: "", criticite: "", implication: "" }];
  }
  return rows;
}

/**
 * @param {{ payload: object, omitPolicyHero?: boolean, politiqueShowHeader?: boolean }} props
 */
export default function PartiesPrenantesDetailView({
  payload,
  omitPolicyHero = false,
  politiqueShowHeader = true,
}) {
  const pm = useMemo(() => mergePolicyMeta(payload), [payload]);
  const parties = useMemo(() => normalizeParties(payload), [payload]);
  const pol = payload?.politique;
  const displayTitle =
    String(pol?.title ?? "").trim() ||
    String(resolveIntitulePolitique(pm) || pm.intitulePolitique || "").trim() ||
    "Politique non renseignée";

  const chartData = useMemo(
    () => cncppPartiesToStakeholderPreview(payload, displayTitle),
    [payload, displayTitle]
  );

  const ringCounts = useMemo(
    () => ({
      1: chartData?.primarie?.length || 0,
      2: chartData?.secondaire?.length || 0,
      3: chartData?.tertiaire?.length || 0,
      4: chartData?.outer?.length || 0,
    }),
    [chartData]
  );

  const [hoveredRing, setHoveredRing] = useState(null);
  const showPolitique = !omitPolicyHero;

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
        <strong>{parties.length}</strong>{" "}
        {parties.length > 1 ? "parties prenantes recensées" : "partie prenante recensée"}
      </p>

      {chartData ? (
        <div className="cncpp-pp-public-layout">
          <div className="cncpp-pp-matrix-preview">
            <StakeholderRadialChart data={chartData} />
          </div>

          <aside className="cncpp-pp-sidebar">
            <div className="cncpp-pp-legend">
              <div className="cncpp-pp-legend__title">
                <Info size={16} aria-hidden />
                Niveaux d&apos;intervention
              </div>
              <ul className="cncpp-pp-legend__list">
                {INTERVENTION_LEVELS.map((level) => {
                  const ringIndex = level.id === "center" ? null : Number(level.id);
                  const count = ringIndex ? ringCounts[ringIndex] : undefined;
                  const isActive =
                    ringIndex == null ? hoveredRing == null : hoveredRing === ringIndex;
                  return (
                    <li key={level.id}>
                      <button
                        type="button"
                        className={`cncpp-pp-legend__item${isActive ? " is-active" : ""}`}
                        onClick={() => setHoveredRing(ringIndex)}
                      >
                        <span
                          className="cncpp-pp-legend__swatch"
                          style={{ background: level.color }}
                          aria-hidden
                        />
                        <span className="cncpp-pp-legend__text">
                          <strong>{level.label}</strong>
                          <span>{level.sublabel}</span>
                        </span>
                        {count !== undefined ? (
                          <span
                            className="cncpp-pp-legend__count"
                            style={{
                              background: isActive ? level.color : "#f1f5f9",
                              color: isActive ? "#fff" : "#64748b",
                            }}
                          >
                            {count}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="cncpp-pp-guide">
              <div className="cncpp-pp-guide__header">
                <BookOpen size={16} aria-hidden />
                <h3>Comment interpréter cette visualisation</h3>
              </div>
              <p className="cncpp-pp-guide__intro">
                Cette visualisation en anneaux concentriques représente l&apos;écosystème institutionnel autour
                d&apos;une politique publique. Chaque niveau indique un degré d&apos;implication différent.
              </p>
              <div className="cncpp-pp-guide__steps">
                {GUIDE_STEPS.map((step) => {
                  const Icon = step.icon;
                  return (
                    <div key={step.label} className="cncpp-pp-guide__step">
                      <span className="cncpp-pp-guide__icon">
                        <Icon size={14} aria-hidden />
                      </span>
                      <div>
                        <strong>{step.label}</strong>
                        <span>{step.desc}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <p className="cncpp-pp-guide__tip">
                Survolez les anneaux pour mettre en évidence un niveau d&apos;intervention spécifique.
              </p>
            </div>
          </aside>
        </div>
      ) : null}

      <div className="pp-verify-sections">
        {parties.map((p, index) => (
          <CncppVerifySection key={String(p.id ?? index)} icon={Users} title={`Partie prenante ${index + 1}`}>
            <CncppVerifyRow label="Nom de la partie prenante" value={p.nom || p.actorCode} />
            <CncppVerifyRow label="Catégorie de la partie prenante" value={p.categorie} />
            <CncppVerifyRow
              label="Contributions potentielles à la politique"
              value={p.contributions || p.description}
            />
            <CncppVerifyRow label="Niveau de criticité dans le succès de la politique" value={p.criticite} />
            <CncppVerifyRow label="Niveau d'implication" value={p.implication} />
          </CncppVerifySection>
        ))}
      </div>

      <style>{`
        .cncpp-pp-public-layout {
          display: grid;
          grid-template-columns: minmax(0, 1.65fr) minmax(280px, 0.85fr);
          gap: 20px;
          margin: 0 0 20px;
          align-items: start;
        }
        .cncpp-pp-matrix-preview {
          padding: 28px 24px 32px;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          background: #f8fafc;
          min-width: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        /* Override obsStakeholderPreviewModal.css (400px) — taille proche du portail public */
        .cncpp-pp-matrix-preview .stake-radial-chart {
          width: min(100%, 760px) !important;
          height: auto !important;
          max-width: 760px !important;
          max-height: none !important;
          aspect-ratio: 1;
          margin: 0 auto;
        }
        .cncpp-pp-matrix-preview .stake-radial-chart__svg {
          width: 100%;
          height: auto;
        }
        .cncpp-pp-sidebar {
          display: grid;
          gap: 12px;
          min-width: 0;
        }
        .cncpp-pp-legend,
        .cncpp-pp-guide {
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          background: #fff;
          padding: 14px 16px;
        }
        .cncpp-pp-legend__title,
        .cncpp-pp-guide__header {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 700;
          color: #0f172a;
          margin-bottom: 12px;
        }
        .cncpp-pp-guide__header h3 {
          margin: 0;
          font-size: 13px;
          font-weight: 700;
        }
        .cncpp-pp-legend__list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          gap: 6px;
        }
        .cncpp-pp-legend__item {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 10px;
          border: 1px solid transparent;
          border-radius: 10px;
          background: #f8fafc;
          cursor: pointer;
          text-align: left;
        }
        .cncpp-pp-legend__item.is-active {
          border-color: #bfdbfe;
          background: #eff6ff;
        }
        .cncpp-pp-legend__swatch {
          width: 14px;
          height: 14px;
          border-radius: 4px;
          flex-shrink: 0;
          border: 1px solid rgba(15, 23, 42, 0.08);
        }
        .cncpp-pp-legend__text {
          display: grid;
          gap: 1px;
          min-width: 0;
          flex: 1;
        }
        .cncpp-pp-legend__text strong {
          font-size: 12px;
          color: #0f172a;
        }
        .cncpp-pp-legend__text span {
          font-size: 11px;
          color: #64748b;
        }
        .cncpp-pp-legend__count {
          min-width: 24px;
          height: 24px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-size: 11px;
          font-weight: 700;
          flex-shrink: 0;
        }
        .cncpp-pp-guide__intro,
        .cncpp-pp-guide__tip {
          margin: 0 0 12px;
          font-size: 12px;
          line-height: 1.55;
          color: #475569;
        }
        .cncpp-pp-guide__tip {
          margin: 12px 0 0;
          padding-top: 10px;
          border-top: 1px solid #f1f5f9;
          color: #64748b;
          font-style: italic;
        }
        .cncpp-pp-guide__steps {
          display: grid;
          gap: 10px;
        }
        .cncpp-pp-guide__step {
          display: flex;
          gap: 10px;
          align-items: flex-start;
        }
        .cncpp-pp-guide__icon {
          width: 26px;
          height: 26px;
          border-radius: 8px;
          background: #eff6ff;
          color: #1d4ed8;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .cncpp-pp-guide__step strong {
          display: block;
          font-size: 12px;
          color: #0f172a;
          margin-bottom: 2px;
        }
        .cncpp-pp-guide__step span {
          font-size: 11px;
          color: #64748b;
          line-height: 1.45;
        }
        @media (max-width: 900px) {
          .cncpp-pp-public-layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </CncppVerifyView>
  );
}
