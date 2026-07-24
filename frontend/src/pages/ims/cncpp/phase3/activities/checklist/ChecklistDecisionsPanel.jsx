import React from "react";
import { CHECKLIST_DECISIONS, CHECKLIST_FEEDBACK } from "./checklistStep3Data";

export default function ChecklistDecisionsPanel() {
  return (
    <>
      <section className="checklist-step3-actions-section" aria-label={CHECKLIST_DECISIONS.panelTitle}>
        <div className="checklist-step3-field-box checklist-step3-field-box--section-head">
          <span className="checklist-step3-field-label">{CHECKLIST_DECISIONS.panelTitle}</span>
        </div>
        <div className="checklist-step3-decisions-pills">
          {CHECKLIST_DECISIONS.options.map((option) => (
            <div
              className={`checklist-step3-decision-pill checklist-step3-decision-pill--${option.variant}`}
              key={option.key}
            >
              {option.label}
            </div>
          ))}
        </div>
      </section>

      <section className="checklist-step3-feedback-section" aria-label={CHECKLIST_FEEDBACK.panelTitle}>
        <div className="checklist-step3-feedback-box">
          <span className="checklist-step3-field-label checklist-step3-field-label--in-box checklist-step3-field-label--underline">
            {CHECKLIST_FEEDBACK.panelTitle}
          </span>
          <p className="checklist-step3-feedback-examples">{CHECKLIST_FEEDBACK.examplesLabel}</p>
          <ul className="checklist-step3-feedback-list">
            {CHECKLIST_FEEDBACK.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
