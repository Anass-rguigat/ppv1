import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCncppFormNav } from "../../../../../../../ims/cncppFormNav";
import EvaluationExAnteStep3 from "../../evaluation/EvaluationExAnteStep3";
import ElaborationGuideShell from "./ElaborationGuideShell";
import { ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";

export default function ElaborationGuideEvaluationStep3Page() {
  const navigate = useNavigate();
  const { canWrite, goFormOrList } = useCncppFormNav();

  return (
    <ElaborationGuideShell
      activeStep="evaluation-3"
      title="Évaluation ex ante"
      subtitle="Contenu attendu dans la note de politique publique."
      contentWidth="full"
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.evaluationStep2)}
          >
            <ArrowLeft size={16} />
            Précédent
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => goFormOrList(ELABORATION_GUIDE_ROUTES.evaluationForm, "evaluation")}
          >
            {canWrite ? "Suivant" : "Voir les saisies"}
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <EvaluationExAnteStep3 />
    </ElaborationGuideShell>
  );
}
