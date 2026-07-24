import React from "react";
import { ClipboardList } from "lucide-react";
import { CHECKLIST_PRINCIPLES, CHECKLIST_STRUCTURE } from "./checklistStep1Data";
import { PRINCIPLE_ICONS } from "./checklistStep1Icons";

export default function ChecklistStructurePanel() {
  return (
    <section className="checklist-panel checklist-panel--structure" aria-label={CHECKLIST_STRUCTURE.panelTitle}>
      <div className="checklist-structure-badge">
        <span className="checklist-structure-badge-icon" aria-hidden>
          <ClipboardList size={18} strokeWidth={2} />
        </span>
        <span className="checklist-structure-badge-text">{CHECKLIST_STRUCTURE.panelTitle}</span>
      </div>

      <div className="checklist-structure-body">
        <div className="checklist-structure-header">
          <div className="checklist-structure-header-spacer" aria-hidden />
          <div className="checklist-structure-phase-chevrons">
            <div className="checklist-structure-phase-col checklist-structure-phase-col--cadrage">
              <div
                className="formal-prior-header-seg formal-prior-header-seg--1 checklist-structure-phase-seg"
                aria-label={CHECKLIST_STRUCTURE.columns[0]}
              >
                <span className="formal-prior-header-text">{CHECKLIST_STRUCTURE.columns[0]}</span>
              </div>
            </div>
            <span className="formal-prior-header-vrule checklist-structure-phase-vrule" aria-hidden />
            <div className="checklist-structure-phase-col checklist-structure-phase-col--elaboration">
              <div
                className="formal-prior-header-seg formal-prior-header-seg--3 checklist-structure-phase-seg"
                aria-label={CHECKLIST_STRUCTURE.columns[1]}
              >
                <span className="formal-prior-header-text">{CHECKLIST_STRUCTURE.columns[1]}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="checklist-principles">
          {CHECKLIST_PRINCIPLES.map((principle) => {
            const Icon = PRINCIPLE_ICONS[principle.key];
            return (
              <article className="checklist-principle-row" key={principle.key}>
                <div className="checklist-principle-title-cell">
                  <span className={`checklist-principle-icon checklist-principle-icon--${principle.variant}`}>
                    <Icon size={20} strokeWidth={1.75} aria-hidden />
                  </span>
                  <h3 className={`checklist-principle-title checklist-principle-title--${principle.variant}`}>
                    {principle.title}
                  </h3>
                </div>
                <p className="checklist-principle-text">{principle.cadrage}</p>
                <p className="checklist-principle-text">{principle.elaboration}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
