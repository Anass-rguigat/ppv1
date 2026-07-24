import React from "react";
import { ClipboardCheck } from "lucide-react";
import { EVALUATION_STEP1_STYLES } from "./evaluationStep1Styles";
import { EVALUATION_STEP2_STYLES } from "./evaluationStep2Styles";
import { CADRAGE_COLUMNS } from "./evaluationStep2Data";
import CadrageSectionCard from "./CadrageSectionCard";

export default function EvaluationExAnteStep2() {
  return (
    <div className="eval-step1-panel eval-step1-panel--wide">
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{EVALUATION_STEP2_STYLES}</style>
      <style>{`
        .eval-step1-panel--wide {
          max-width: none;
        }
      `}</style>

      <div className="eval-step1-top">
        <div className="eval-step1-icon">
          <ClipboardCheck size={36} strokeWidth={1.5} />
        </div>
        <div className="eval-step1-title-wrap">
          <h1 className="eval-step1-title">
            Le modèle de note de cadrage se compose de 7 sections qui précisent les objectifs et attentes
            de la politique publique, tout en détaillant les orientations et contraintes
          </h1>
        </div>
      </div>

      <div className="eval-step2-columns">
          {CADRAGE_COLUMNS.map((column, colIndex) => (
            <div className="eval-step2-col" key={colIndex}>
              {column.map((section) => (
                <CadrageSectionCard key={section.num || section.title} {...section} />
              ))}
            </div>
          ))}
      </div>
    </div>
  );
}
