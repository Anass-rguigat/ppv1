import React from "react";
import { CHECKLIST_ALIGNMENT_ROWS, CHECKLIST_PAGE2 } from "./checklistStep3Data";
import ChecklistPageFooter from "./ChecklistPageFooter";
import ChecklistPageBanner from "./ChecklistPageBanner";

export default function ChecklistEvalPage2() {
  const { title, subtitle, commentBullets, pageLabel } = CHECKLIST_PAGE2;

  return (
    <article className="checklist-step3-page checklist-step3-page--mockup" aria-label={title}>
      <ChecklistPageBanner title={title} />

      <div className="checklist-step3-field-box checklist-step3-field-box--subtitle">
        <span className="checklist-step3-field-label">{subtitle}</span>
      </div>

      <div className="checklist-step3-alignment-table">
        {CHECKLIST_ALIGNMENT_ROWS.map((row) => (
          <div className="checklist-step3-alignment-row" key={row.key}>
            <div
              className={`checklist-step3-alignment-label checklist-step3-alignment-label--${row.variant}`}
            >
              {row.title}
            </div>

            <div className="checklist-step3-alignment-comments">
              <ul>
                {commentBullets.map((bullet) => (
                  <li key={`${row.key}-${bullet}`}>{bullet}</li>
                ))}
              </ul>
            </div>

            <div className="checklist-step3-alignment-status" aria-hidden>
              <span className="checklist-step3-status-sq checklist-step3-status-sq--green" />
              <span className="checklist-step3-status-sq checklist-step3-status-sq--amber" />
              <span className="checklist-step3-status-sq checklist-step3-status-sq--red" />
            </div>
          </div>
        ))}
      </div>

      <ChecklistPageFooter label={pageLabel} />
    </article>
  );
}
