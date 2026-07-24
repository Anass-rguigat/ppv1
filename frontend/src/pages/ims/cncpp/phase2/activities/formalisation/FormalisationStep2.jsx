import React from "react";
import { BookOpen } from "lucide-react";
import { EVALUATION_STEP1_STYLES } from "../evaluation/evaluationStep1Styles";
import { FORMALISATION_STEP2_STYLES } from "./formalisationStep2Styles";
import { FORMALISATION_STEP2_TITLE } from "./formalisationStep2Data";
import FormalMethodTable from "./FormalMethodTable";

export default function FormalisationStep2() {
  return (
    <div className="eval-step1-panel eval-step1-panel--wide formal-step2-panel">
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{FORMALISATION_STEP2_STYLES}</style>
      <style>{`
        .eval-step1-panel--wide {
          max-width: none;
        }
      `}</style>

      <div className="eval-step1-top">
        <div className="eval-step1-icon">
          <BookOpen size={36} strokeWidth={1.5} />
        </div>
        <div className="eval-step1-title-wrap">
          <h1 className="eval-step1-title">{FORMALISATION_STEP2_TITLE}</h1>
        </div>
      </div>

      <FormalMethodTable />
    </div>
  );
}
