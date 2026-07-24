import React from "react";
import { ChevronRight, GitBranch } from "lucide-react";
import { EVALUATION_STEP1_STYLES } from "../evaluation/evaluationStep1Styles";
import { FORMALISATION_STEP1_STYLES } from "./formalisationStep1Styles";
import { MEASURE_OPTIONS, PRIORITISATION_STEPS } from "./formalisationStep1Data";
import { FormalOptionsSectionLabel, FormalProcessSectionLabel } from "./FormalSectionLabelBar";
import FormalPriorProcessPanel from "./FormalPriorProcessPanel";
import FormalOptionsPanel from "./FormalOptionsPanel";

export default function FormalisationStep1() {
  return (
    <div className="eval-step1-panel eval-step1-panel--wide formal-step1-panel">
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{FORMALISATION_STEP1_STYLES}</style>
      <style>{`
        .eval-step1-panel--wide {
          max-width: none;
        }
      `}</style>

      <div className="eval-step1-top">
        <div className="eval-step1-icon">
          <GitBranch size={36} strokeWidth={1.5} />
        </div>
        <div className="eval-step1-title-wrap">
          <h1 className="eval-step1-title">
            L&apos;évaluation ex-ante à travers la modélisation s&apos;inscrit dans le processus de
            priorisation et de choix des interventions lors de l&apos;élaboration de la politique
            publique
          </h1>
        </div>
      </div>

      <div className="formal-flow-block">
        <div className="formal-flow-block__label-options">
          <FormalOptionsSectionLabel />
        </div>
        <span className="formal-flow-block__label-spacer" aria-hidden />

        <div className="formal-flow-block__options">
          <FormalOptionsPanel options={MEASURE_OPTIONS} />
        </div>

        <div className="formal-flow-block__arrow formal-flow-arrow" aria-hidden>
          <ChevronRight size={40} strokeWidth={2.5} />
        </div>

        <div className="formal-flow-block__label-process">
          <FormalProcessSectionLabel />
        </div>

        <div className="formal-flow-block__process formal-process-wrap" aria-label="Processus de priorisation des options">
          <FormalPriorProcessPanel steps={PRIORITISATION_STEPS} />
        </div>
      </div>
    </div>
  );
}
