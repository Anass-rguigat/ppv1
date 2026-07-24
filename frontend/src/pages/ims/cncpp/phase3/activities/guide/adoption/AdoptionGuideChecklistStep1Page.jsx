import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ChecklistStep1 from "../../checklist/ChecklistStep1";
import AdoptionGuideShell from "./AdoptionGuideShell";
import { ADOPTION_GUIDE_ROUTES } from "./adoptionGuideConstants";
import { loadAdoptionGuideDraft } from "./adoptionGuideDraft";

export default function AdoptionGuideChecklistStep1Page() {
  const navigate = useNavigate();

  useEffect(() => {
    const d = loadAdoptionGuideDraft();
    if (!d.politiqueVerified) {
      navigate(ADOPTION_GUIDE_ROUTES.politiqueVerification, { replace: true });
    }
  }, [navigate]);

  return (
    <AdoptionGuideShell
      activeStep="checklist-1"
      title="Checklist d'adoption"
      subtitle="Introduction à la checklist d'assurance qualité."
      contentWidth="full"
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ADOPTION_GUIDE_ROUTES.politiqueVerification)}
          >
            <ArrowLeft size={16} />
            Précédent
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => navigate(ADOPTION_GUIDE_ROUTES.checklistStep2)}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <ChecklistStep1 />
    </AdoptionGuideShell>
  );
}
