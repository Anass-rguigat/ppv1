import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import EvaluationExAnteStep1 from "../../evaluation/EvaluationExAnteStep1";
import ElaborationGuideShell from "./ElaborationGuideShell";
import { ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";
import { loadElaborationGuideDraft } from "./elaborationGuideDraft";

export default function ElaborationGuideEvaluationStep1Page() {
  const navigate = useNavigate();

  useEffect(() => {
    const d = loadElaborationGuideDraft();
    if (!d.politiqueVerified) {
      navigate(ELABORATION_GUIDE_ROUTES.politiqueVerification, { replace: true });
    }
  }, [navigate]);

  return (
    <ElaborationGuideShell
      activeStep="evaluation-1"
      title="Évaluation ex ante"
      subtitle="Introduction à la note de politique publique."
      contentWidth="full"
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.politiqueVerification)}
          >
            <ArrowLeft size={16} />
            Précédent
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.evaluationStep2)}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <EvaluationExAnteStep1 />
    </ElaborationGuideShell>
  );
}
