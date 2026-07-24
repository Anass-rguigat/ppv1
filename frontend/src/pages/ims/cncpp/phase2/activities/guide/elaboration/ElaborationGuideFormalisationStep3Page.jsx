import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FormalisationStep3 from "../../formalisation/FormalisationStep3";
import ElaborationGuideShell from "./ElaborationGuideShell";
import { ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";

export default function ElaborationGuideFormalisationStep3Page() {
  const navigate = useNavigate();

  return (
    <ElaborationGuideShell
      activeStep="formalisation-3"
      title="Formalisation ex ante"
      subtitle="Démarche de formalisation."
      contentWidth="full"
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.formalisationStep2)}
          >
            <ArrowLeft size={16} />
            Précédent
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.formalisationStep4)}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <FormalisationStep3 />
    </ElaborationGuideShell>
  );
}
