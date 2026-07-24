import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCncppFormNav } from "../../../../../../../ims/cncppFormNav";
import ChecklistStep3 from "../../checklist/ChecklistStep3";
import AdoptionGuideShell from "./AdoptionGuideShell";
import { ADOPTION_GUIDE_ROUTES } from "./adoptionGuideConstants";

export default function AdoptionGuideChecklistStep3Page() {
  const navigate = useNavigate();
  const { canWrite, goFormOrList } = useCncppFormNav();

  return (
    <AdoptionGuideShell
      activeStep="checklist-3"
      title="Checklist d'adoption"
      subtitle="Comment utiliser la checklist."
      contentWidth="full"
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ADOPTION_GUIDE_ROUTES.checklistStep2)}
          >
            <ArrowLeft size={16} />
            Précédent
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() =>
              goFormOrList(ADOPTION_GUIDE_ROUTES.checklistForm, "checklist", {
                state: { adoptionGuide: true },
              })
            }
          >
            {canWrite ? "Ouvrir le formulaire" : "Voir les saisies"}
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <ChecklistStep3 />
    </AdoptionGuideShell>
  );
}
