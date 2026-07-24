import React from "react";
import { PenTool } from "lucide-react";
import { EVALUATION_STEP1_STYLES } from "./evaluationStep1Styles";
import { EVALUATION_STEP3_STYLES } from "./evaluationStep3Styles";
import { WRITING_PRINCIPLES } from "./evaluationStep3Data";
import WritingPrincipleCard from "./WritingPrincipleCard";

export default function EvaluationExAnteStep3() {
  return (
    <div className="eval-step3-panel">
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{EVALUATION_STEP3_STYLES}</style>

      <div className="eval-step1-top" style={{ marginBottom: "32px" }}>
        <div className="eval-step1-icon">
          <PenTool size={36} strokeWidth={1.5} />
        </div>
        <div className="eval-step1-title-wrap">
          <h1 className="eval-step1-title">
            La rédaction des notes de politique publique doit suivre trois principes selon les
            meilleures pratiques observées à l’international
          </h1>
        </div>
      </div>

      <div className="eval-step3-cards">
        {WRITING_PRINCIPLES.map((principle) => (
          <WritingPrincipleCard key={principle.id} {...principle} />
        ))}
      </div>
    </div>
  );
}
