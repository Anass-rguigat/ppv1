import React from "react";
import { Search } from "lucide-react";
import { CHECKLIST_STEP2_FOOTER } from "./checklistStep2Data";

export default function ChecklistStep2FooterBanner() {
  return (
    <aside className="checklist-footer-banner checklist-footer-banner--step2" aria-label="Utilisation de la checklist">
      <div className="checklist-footer-icon">
        <Search size={22} strokeWidth={2} aria-hidden />
      </div>
      <p className="checklist-footer-text">
        {CHECKLIST_STEP2_FOOTER.before}
        <strong>{CHECKLIST_STEP2_FOOTER.highlight}</strong>
        {CHECKLIST_STEP2_FOOTER.after}
      </p>
    </aside>
  );
}
