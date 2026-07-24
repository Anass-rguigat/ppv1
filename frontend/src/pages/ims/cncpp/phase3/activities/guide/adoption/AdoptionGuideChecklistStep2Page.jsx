import React from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ChecklistStep2 from "../../checklist/ChecklistStep2";
import AdoptionGuideShell from "./AdoptionGuideShell";
import { ADOPTION_GUIDE_ROUTES } from "./adoptionGuideConstants";

export default function AdoptionGuideChecklistStep2Page() {
  const navigate = useNavigate();

  return (
    <AdoptionGuideShell
      activeStep="checklist-2"
      title="Checklist d'adoption"
      subtitle="Principes de la checklist."
      contentWidth="full"
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ADOPTION_GUIDE_ROUTES.checklistStep1)}
          >
            <ArrowLeft size={16} />
            Précédent
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => navigate(ADOPTION_GUIDE_ROUTES.checklistStep3)}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <ChecklistStep2 />
    </AdoptionGuideShell>
  );
}
