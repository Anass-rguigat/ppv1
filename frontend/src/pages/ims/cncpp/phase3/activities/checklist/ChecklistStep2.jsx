import React from "react";
import { ChevronRight, ClipboardList } from "lucide-react";
import { EVALUATION_STEP1_STYLES } from "../../../phase2/activities/evaluation/evaluationStep1Styles";
import { CHECKLIST_STEP1_STYLES } from "./checklistStep1Styles";
import { CHECKLIST_STEP2_STYLES } from "./checklistStep2Styles";
import { CHECKLIST_STEP2_TITLE } from "./checklistStep2Data";
import ChecklistScoringPanel from "./ChecklistScoringPanel";
import ChecklistActionsPanel from "./ChecklistActionsPanel";
import ChecklistStep2FooterBanner from "./ChecklistStep2FooterBanner";

export default function ChecklistStep2() {
  return (
    <div className="eval-step1-panel eval-step1-panel--wide checklist-step1-panel">
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{CHECKLIST_STEP1_STYLES}</style>
      <style>{CHECKLIST_STEP2_STYLES}</style>
      <style>{`
        .eval-step1-panel--wide {
          max-width: none;
        }
      `}</style>

      <div className="eval-step1-top">
        <div className="eval-step1-icon">
          <ClipboardList size={36} strokeWidth={1.5} />
        </div>
        <div className="eval-step1-title-wrap">
          <h1 className="eval-step1-title">{CHECKLIST_STEP2_TITLE}</h1>
        </div>
      </div>

      <div className="checklist-step1-layout">
        <div className="checklist-step1-main checklist-step2-main">
          <div className="checklist-step1-left checklist-step2-left">
            <ChecklistScoringPanel />
          </div>

          <div className="checklist-step1-arrow" aria-hidden>
            <ChevronRight size={40} strokeWidth={2.5} />
          </div>

          <div className="checklist-step1-right checklist-step2-right">
            <ChecklistActionsPanel />
          </div>
        </div>

        <ChecklistStep2FooterBanner />
      </div>
    </div>
  );
}
