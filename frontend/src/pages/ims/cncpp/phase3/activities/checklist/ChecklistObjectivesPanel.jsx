import React from "react";
import { Target } from "lucide-react";
import { CHECKLIST_OBJECTIVES } from "./checklistStep1Data";

export default function ChecklistObjectivesPanel() {
  return (
    <section className="checklist-panel checklist-panel--objectives" aria-label={CHECKLIST_OBJECTIVES.panelTitle}>
      <div className="checklist-objectives-badge">
        <span className="checklist-objectives-badge-icon" aria-hidden>
          <Target size={18} strokeWidth={2} />
        </span>
        <span className="checklist-objectives-badge-text">{CHECKLIST_OBJECTIVES.panelTitle}</span>
      </div>

      <div className="checklist-objectives-body">
        <p className="checklist-objectives-intro">{CHECKLIST_OBJECTIVES.intro}</p>

        <ul className="checklist-objectives-list">
          {CHECKLIST_OBJECTIVES.items.map((item) => (
            <li key={item.label}>
              <span className="checklist-objectives-label">{item.label} :</span>{" "}
              <span className="checklist-objectives-text">{item.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
