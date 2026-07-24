import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FormalisationStep1 from "../../formalisation/FormalisationStep1";
import ElaborationGuideShell from "./ElaborationGuideShell";
import { ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";
import { loadElaborationGuideDraft } from "./elaborationGuideDraft";

export default function ElaborationGuideFormalisationStep1Page() {
  const navigate = useNavigate();

  useEffect(() => {
    const d = loadElaborationGuideDraft();
    if (!d.evaluationVerified) {
      navigate(ELABORATION_GUIDE_ROUTES.evaluationForm, { replace: true });
    }
  }, [navigate]);

  return (
    <ElaborationGuideShell
      activeStep="formalisation-1"
      title="Formalisation ex ante"
      subtitle="Introduction à la formalisation de la politique."
      contentWidth="full"
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.evaluationForm)}
          >
            <ArrowLeft size={16} />
            Précédent
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.formalisationStep2)}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <FormalisationStep1 />
    </ElaborationGuideShell>
  );
}
