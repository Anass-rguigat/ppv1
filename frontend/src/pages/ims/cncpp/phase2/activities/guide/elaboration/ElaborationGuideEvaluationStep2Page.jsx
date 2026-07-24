import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import EvaluationExAnteStep2 from "../../evaluation/EvaluationExAnteStep2";
import ElaborationGuideShell from "./ElaborationGuideShell";
import { ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";

export default function ElaborationGuideEvaluationStep2Page() {
  const navigate = useNavigate();

  return (
    <ElaborationGuideShell
      activeStep="evaluation-2"
      title="Évaluation ex ante"
      subtitle="Cadre méthodologique de l'évaluation."
      contentWidth="full"
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.evaluationStep1)}
          >
            <ArrowLeft size={16} />
            Précédent
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.evaluationStep3)}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <EvaluationExAnteStep2 />
    </ElaborationGuideShell>
  );
}
