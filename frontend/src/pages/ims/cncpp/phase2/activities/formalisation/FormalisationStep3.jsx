import React from "react";
import { ChevronRight, Scale } from "lucide-react";
import { EVALUATION_STEP1_STYLES } from "../evaluation/evaluationStep1Styles";
import { FORMALISATION_STEP3_STYLES } from "./formalisationStep3Styles";
import { FORMALISATION_STEP3_TITLE } from "./formalisationStep3Data";
import FormalCriteriaTable from "./FormalCriteriaTable";
import FormalProcessFourSteps from "./FormalProcessFourSteps";
import FormalStep3InfoNote from "./FormalStep3InfoNote";

export default function FormalisationStep3() {
  return (
    <div className="eval-step1-panel eval-step1-panel--wide formal-step3-panel">
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{FORMALISATION_STEP3_STYLES}</style>
      <style>{`
        .eval-step1-panel--wide {
          max-width: none;
        }
      `}</style>

      <div className="eval-step1-top">
        <div className="eval-step1-icon">
          <Scale size={36} strokeWidth={1.5} />
        </div>
        <div className="eval-step1-title-wrap">
          <h1 className="eval-step1-title">{FORMALISATION_STEP3_TITLE}</h1>
        </div>
      </div>

      <div className="formal-step3-layout">
        <div className="formal-step3-left">
          <FormalCriteriaTable />
          <FormalStep3InfoNote />
        </div>

        <div className="formal-step3-arrow" aria-hidden>
          <ChevronRight size={40} strokeWidth={2.5} />
        </div>

        <div className="formal-step3-process-wrap">
          <FormalProcessFourSteps />
        </div>
      </div>
    </div>
  );
}
