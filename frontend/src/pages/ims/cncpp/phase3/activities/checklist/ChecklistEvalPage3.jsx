import React from "react";
import { CHECKLIST_PAGE3 } from "./checklistStep3Data";
import ChecklistNotationPanel from "./ChecklistNotationPanel";
import ChecklistDecisionsPanel from "./ChecklistDecisionsPanel";
import ChecklistPageFooter from "./ChecklistPageFooter";
import ChecklistPageBanner from "./ChecklistPageBanner";

export default function ChecklistEvalPage3() {
  return (
    <article className="checklist-step3-page checklist-step3-page--mockup" aria-label={CHECKLIST_PAGE3.title}>
      <ChecklistPageBanner title={CHECKLIST_PAGE3.title} />

      <ChecklistNotationPanel />
      <ChecklistDecisionsPanel />

      <ChecklistPageFooter label={CHECKLIST_PAGE3.pageLabel} />
    </article>
  );
}
