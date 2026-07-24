import React from "react";
import { Calendar } from "lucide-react";
import { CHECKLIST_PAGE1 } from "./checklistStep3Data";
import ChecklistPageFooter from "./ChecklistPageFooter";
import ChecklistPageBanner from "./ChecklistPageBanner";

export default function ChecklistEvalPage1() {
  const { title, fields, executiveSummary, pageLabel } = CHECKLIST_PAGE1;

  return (
    <article className="checklist-step3-page checklist-step3-page--mockup" aria-label={title}>
      <ChecklistPageBanner title={title} />

      <div className="checklist-step3-form-fields">
        {fields.map((field) => {
          if (field.type === "dates") {
            return (
              <div className="checklist-step3-form-row checklist-step3-form-row--dates" key={field.key}>
                {field.items.map((dateField) => (
                  <div
                    className="checklist-step3-field-box checklist-step3-field-box--date"
                    key={dateField.key}
                  >
                    <span className="checklist-step3-field-label">{dateField.label}</span>
                    <Calendar size={14} strokeWidth={2} className="checklist-step3-field-calendar" aria-hidden />
                  </div>
                ))}
              </div>
            );
          }

          return (
            <div
              className={`checklist-step3-field-box${field.fullWidth ? " checklist-step3-field-box--large" : ""}`}
              key={field.key}
            >
              <span className="checklist-step3-field-label">{field.label}</span>
            </div>
          );
        })}
      </div>

      <section className="checklist-step3-executive" aria-label={executiveSummary.title}>
        <div className="checklist-step3-decision-row">
          <span className="checklist-step3-decision-badge">{executiveSummary.decisionLabel}</span>
          <div className="checklist-step3-decision-value">{executiveSummary.decisionValue}</div>
        </div>

        <div className="checklist-step3-summary-box">
          <span className="checklist-step3-field-label checklist-step3-field-label--in-box">
            {executiveSummary.title}
          </span>
          <p>{executiveSummary.summaryText}</p>
        </div>
      </section>

      <ChecklistPageFooter label={pageLabel} />
    </article>
  );
}
