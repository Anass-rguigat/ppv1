import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCncppFormNav } from "../../../../../../../ims/cncppFormNav";
import FormalisationStep4Intro from "../../formalisation/FormalisationStep4Intro";
import ElaborationGuideShell from "./ElaborationGuideShell";
import { ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";

export default function ElaborationGuideFormalisationStep4Page() {
  const navigate = useNavigate();
  const { canWrite, goFormOrList } = useCncppFormNav();

  return (
    <ElaborationGuideShell
      activeStep="formalisation-4"
      title="Formalisation ex ante"
      subtitle="Questionnaire de formalisation ex ante."
      contentWidth="full"
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ELABORATION_GUIDE_ROUTES.formalisationStep3)}
          >
            <ArrowLeft size={16} />
            Précédent
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() =>
              goFormOrList(ELABORATION_GUIDE_ROUTES.formalisationForm, "formalisation", {
                state: { elaborationGuide: true },
              })
            }
          >
            {canWrite ? "Ouvrir le formulaire" : "Voir les saisies"}
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <FormalisationStep4Intro />
    </ElaborationGuideShell>
  );
}
