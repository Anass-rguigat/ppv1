import React from "react";
import { Search } from "lucide-react";
import { CHECKLIST_FOOTER_BANNER } from "./checklistStep1Data";

export default function ChecklistFooterBanner() {
  return (
    <aside className="checklist-footer-banner" aria-label="Présentation de la checklist">
      <div className="checklist-footer-icon">
        <Search size={22} strokeWidth={2} aria-hidden />
      </div>
      <p className="checklist-footer-text">
        {CHECKLIST_FOOTER_BANNER.before}
        <strong>{CHECKLIST_FOOTER_BANNER.highlight}</strong>
        {CHECKLIST_FOOTER_BANNER.after}
      </p>
    </aside>
  );
}
