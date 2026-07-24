import React from "react";
import { CHECKLIST_SCORING } from "./checklistStep2Data";
import { PRINCIPLE_ICONS } from "./checklistStep1Icons";

export default function ChecklistScoringPanel() {
  return (
    <section className="checklist-step2-section checklist-step2-section--scoring" aria-label={CHECKLIST_SCORING.panelTitle}>
      <h2 className="checklist-step2-panel-title">{CHECKLIST_SCORING.panelTitle}</h2>
      <div className="checklist-step2-panel-rule" aria-hidden />

      <div className="checklist-scoring-body">
        <div className="checklist-scoring-table" role="table" aria-label={CHECKLIST_SCORING.panelTitle}>
          <div className="checklist-scoring-header-row" role="row">
            <div className="checklist-scoring-cell checklist-scoring-cell--corner" role="columnheader">
              Principes directeurs
            </div>
            {CHECKLIST_SCORING.scoreColumns.map((col) => (
              <div className="checklist-scoring-cell checklist-scoring-cell--head" role="columnheader" key={col.num}>
                <span className="checklist-scoring-head-num">{col.num}</span>
                <span className="checklist-scoring-head-label">{col.label}</span>
              </div>
            ))}
          </div>

          {CHECKLIST_SCORING.rows.map((row) => {
            const Icon = PRINCIPLE_ICONS[row.key];
            return (
              <div className={`checklist-scoring-row checklist-scoring-row--${row.variant}`} role="row" key={row.key}>
                <div className="checklist-scoring-cell checklist-scoring-cell--principle" role="rowheader">
                  <span className={`checklist-scoring-principle-icon checklist-scoring-principle-icon--${row.variant}`}>
                    <Icon size={18} strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className={`checklist-scoring-principle-title checklist-scoring-principle-title--${row.variant}`}>
                    {row.title}
                  </span>
                </div>
                {row.scores.map((text, index) => (
                  <div className="checklist-scoring-cell checklist-scoring-cell--score" role="cell" key={index}>
                    {text}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
