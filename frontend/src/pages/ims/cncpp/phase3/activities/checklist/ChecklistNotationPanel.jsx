import React from "react";
import { CHECKLIST_NOTATION } from "./checklistStep3Data";
import { PRINCIPLE_ICONS } from "./checklistStep1Icons";

export default function ChecklistNotationPanel() {
  return (
    <section className="checklist-step3-notation-section" aria-label={CHECKLIST_NOTATION.notationLabel}>
      <div className="checklist-step3-notation-table" role="presentation">
        <div className="checklist-step3-notation-header">
          <div className="checklist-step3-notation-cell checklist-step3-notation-cell--corner">
            {CHECKLIST_NOTATION.cornerLabel}
          </div>
          <div className="checklist-step3-notation-cell checklist-step3-notation-cell--notation-head">
            <span className="checklist-step3-notation-head-label">{CHECKLIST_NOTATION.notationLabel}</span>
            <div className="checklist-step3-notation-head-scores">
              {CHECKLIST_NOTATION.scoreOptions.map((num) => (
                <span className="checklist-step3-score-box checklist-step3-score-box--head" key={num}>
                  {num}
                </span>
              ))}
            </div>
          </div>
        </div>

        {CHECKLIST_NOTATION.principles.map((principle) => {
          const Icon = PRINCIPLE_ICONS[principle.key];
          return (
            <div
              className={`checklist-step3-notation-row checklist-step3-notation-row--${principle.variant}`}
              key={principle.key}
            >
              <div className="checklist-step3-notation-cell checklist-step3-notation-cell--principle">
                <span className={`checklist-step3-principle-pill checklist-step3-principle-pill--${principle.variant}`}>
                  <span className="checklist-step3-principle-pill-icon" aria-hidden>
                    <Icon size={16} strokeWidth={1.75} />
                  </span>
                  {principle.shortTitle}
                </span>
              </div>
              <div className="checklist-step3-notation-cell checklist-step3-notation-cell--scores">
                <div className="checklist-step3-score-boxes">
                  {CHECKLIST_NOTATION.scoreOptions.map((num) => (
                    <span className="checklist-step3-score-box" key={num}>
                      {num}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
