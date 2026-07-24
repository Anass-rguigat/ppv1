import React, { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import AdoptionGuideShell from "./AdoptionGuideShell";
import { ADOPTION_GUIDE_PHASE3_HOME, ADOPTION_GUIDE_ROUTES } from "./adoptionGuideConstants";
import { clearAdoptionGuideDraft, loadAdoptionGuideDraft } from "./adoptionGuideDraft";

export default function AdoptionGuideTerminePage() {
  const navigate = useNavigate();

  useEffect(() => {
    const d = loadAdoptionGuideDraft();
    if (!d.checklistVerified || !d.checklistPdfVerified) {
      if (d.checklistVerified && !d.checklistPdfVerified) {
        navigate(ADOPTION_GUIDE_ROUTES.checklistPdf, { replace: true });
        return;
      }
      navigate(
        d.politiqueVerified
          ? ADOPTION_GUIDE_ROUTES.checklistForm
          : ADOPTION_GUIDE_ROUTES.politique,
        { replace: true, state: { adoptionGuide: true } }
      );
    }
  }, [navigate]);

  return (
    <AdoptionGuideShell
      activeStep="termine"
      title="Parcours terminé"
      subtitle="La checklist d'adoption a été enregistrée pour cette politique."
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() =>
              navigate(ADOPTION_GUIDE_ROUTES.checklistForm, { state: { adoptionGuide: true } })
            }
          >
            Revoir la checklist
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => {
              clearAdoptionGuideDraft();
              navigate(ADOPTION_GUIDE_PHASE3_HOME);
            }}
          >
            Retour à la phase 3
          </button>
        </>
      }
    >
      <div className="cg-termine-wrap">
        <div className="cg-termine-panel cg-verify-panel">
          <CheckCircle2 size={48} color="#16a34a" strokeWidth={2} />
          <h2>Parcours complété</h2>
          <p>
            Vous pouvez consulter votre enregistrement dans la liste « Checklist adoption », ou démarrer une nouvelle
            politique depuis la phase 3.
          </p>
        </div>
      </div>
    </AdoptionGuideShell>
  );
}
