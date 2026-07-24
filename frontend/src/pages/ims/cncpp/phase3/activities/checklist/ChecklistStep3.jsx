import React from "react";
import { ClipboardList } from "lucide-react";
import { EVALUATION_STEP1_STYLES } from "../../../phase2/activities/evaluation/evaluationStep1Styles";
import { CHECKLIST_STEP1_STYLES } from "./checklistStep1Styles";
import { CHECKLIST_STEP3_STYLES } from "./checklistStep3Styles";
import { CHECKLIST_STEP3_SLIDES_TITLE, CHECKLIST_STEP3_TITLE } from "./checklistStep3Data";
import ChecklistStep3Carousel from "./ChecklistStep3Carousel";

export default function ChecklistStep3() {
  return (
    <div className="eval-step1-panel eval-step1-panel--wide checklist-step1-panel">
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{CHECKLIST_STEP1_STYLES}</style>
      <style>{CHECKLIST_STEP3_STYLES}</style>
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
          <h1 className="eval-step1-title">{CHECKLIST_STEP3_TITLE}</h1>
        </div>
      </div>

      <div className="eval-step1-subhead checklist-step3-slides-head">
        <span className="eval-step1-subhead-icon" aria-hidden>
          <ClipboardList size={14} strokeWidth={2.5} />
        </span>
        <h2 className="checklist-step3-slides-title">{CHECKLIST_STEP3_SLIDES_TITLE}</h2>
      </div>

      <div className="checklist-step3-layout">
        <ChecklistStep3Carousel />
      </div>
    </div>
  );
}
