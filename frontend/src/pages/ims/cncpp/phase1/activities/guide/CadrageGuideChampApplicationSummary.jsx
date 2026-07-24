import React, { useMemo } from "react";
import { P1DetailValue } from "../_shared/phase1DetailViewPrimitives";
import PolitiquePubliquePolicyDetailView from "../politiques-publiques/PolitiquePubliquePolicyDetailView";
import { VCD_NOTE_SECTIONS } from "../validation-cadrage/validationCadrageDetailSchema";
import { pickChampApplicationNote } from "./cadrageGuideValidationHelpers";

const CHAMP_SECTION = VCD_NOTE_SECTIONS.find((s) => s.id === "champ");

export default function CadrageGuideChampApplicationSummary({ champNote, politiqueRow }) {
  const note = useMemo(() => pickChampApplicationNote(champNote), [champNote]);

  return (
    <div className="cg-champ-summary">
      <style>{`
        .cg-champ-summary .cg-champ-summary-section {
          margin-top: 24px;
        }
        .cg-champ-summary .cg-champ-summary-title {
          font-size: 15px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 16px;
          padding-bottom: 10px;
          border-bottom: 2px solid #f1f5f9;
        }
        .cg-champ-summary .cg-champ-row {
          margin-bottom: 18px;
        }
        .cg-champ-summary .cg-champ-row:last-child { margin-bottom: 0; }
        .cg-champ-summary .cg-champ-q {
          font-size: 13px;
          font-weight: 600;
          color: #475569;
          margin: 0 0 8px;
          line-height: 1.45;
        }
      `}</style>

      {politiqueRow ? (
        <PolitiquePubliquePolicyDetailView
          policyMeta={politiqueRow.policyMeta}
          title={politiqueRow.title}
        />
      ) : null}

      {CHAMP_SECTION ? (
        <section className="cg-champ-summary-section">
          <h3 className="cg-champ-summary-title">{CHAMP_SECTION.title}</h3>
          {CHAMP_SECTION.rows.map((r) => (
            <div key={r.key} className="cg-champ-row">
              <p className="cg-champ-q">{r.label}</p>
              <P1DetailValue text={note[r.key]} />
            </div>
          ))}
        </section>
      ) : null}
    </div>
  );
}
