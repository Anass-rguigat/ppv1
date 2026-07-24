import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FormalisationStep2 from "../../formalisation/FormalisationStep2";
import ElaborationGuideShell from "./ElaborationGuideShell";
import { ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";

export default function ElaborationGuideFormalisationStep2Page() {
  const navigate = useNavigate();

  return (
    <ElaborationGuideShell
      activeStep="formalisation-2"
      title="Formalisation ex ante"
      subtitle="Objectifs de la formalisation."
      contentWidth="full"
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.formalisationStep1)}
          >
            <ArrowLeft size={16} />
            Précédent
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.formalisationStep3)}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <FormalisationStep2 />
    </ElaborationGuideShell>
  );
}
