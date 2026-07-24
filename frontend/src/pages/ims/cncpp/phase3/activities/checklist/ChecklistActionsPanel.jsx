import React from "react";
import { Check, ChevronDown, Minus, X } from "lucide-react";
import { CHECKLIST_ACTIONS } from "./checklistStep2Data";

const ACTION_ICONS = {
  satisfaisant: Check,
  moyen: Minus,
  insuffisant: X,
};

export default function ChecklistActionsPanel() {
  return (
    <section
      className="checklist-step2-section checklist-step2-section--actions"
      aria-label={CHECKLIST_ACTIONS.panelTitle}
    >
      <h2 className="checklist-step2-panel-title">{CHECKLIST_ACTIONS.panelTitle}</h2>
      <div className="checklist-step2-panel-rule" aria-hidden />

      <div className="checklist-actions-body">
        {CHECKLIST_ACTIONS.items.map((item) => {
          const StatusIcon = ACTION_ICONS[item.key];
          return (
            <article className={`checklist-action-row checklist-action-row--${item.variant}`} key={item.key}>
              <div className="checklist-action-criteria">
                <span className={`checklist-action-status-icon checklist-action-status-icon--${item.variant}`}>
                  <StatusIcon size={18} strokeWidth={2.5} aria-hidden />
                </span>
                <div className="checklist-action-criteria-content">
                  <h3 className={`checklist-action-title checklist-action-title--${item.variant}`}>{item.title}</h3>
                  <ul className="checklist-action-criteria-list">
                    {item.criteria.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <ChevronDown className="checklist-action-arrow" size={22} strokeWidth={2.5} aria-hidden />
              <p className="checklist-action-text">{item.action}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
