import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PolitiquePubliqueBlock from "../../../../phase1/activities/PolitiquePubliqueBlock";
import AdoptionGuideShell from "./AdoptionGuideShell";
import { ADOPTION_GUIDE_PHASE3_HOME, ADOPTION_GUIDE_ROUTES } from "./adoptionGuideConstants";
import { loadAdoptionGuideDraft } from "./adoptionGuideDraft";
import { persistAdoptionGuidePolitiqueStep } from "./adoptionGuidePolitiqueShared";

export default function AdoptionGuidePolitiquePage() {
  const navigate = useNavigate();
  const politiqueRef = useRef(null);
  const [initialPolitiqueId, setInitialPolitiqueId] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const draft = loadAdoptionGuideDraft();
    if (draft.politiquePubliqueId != null) {
      setInitialPolitiqueId(draft.politiquePubliqueId);
    }
    setReady(true);
  }, []);

  if (!ready) return null;

  return (
    <AdoptionGuideShell
      activeStep="politique"
      title="Politique publique"
      subtitle="Sélectionnez une politique existante ou créez-en une nouvelle via « Autre », puis passez à la vérification."
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ADOPTION_GUIDE_PHASE3_HOME)}
          >
            <ArrowLeft size={16} />
            Retour à la phase 3
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() =>
              void persistAdoptionGuidePolitiqueStep(politiqueRef, () =>
                navigate(ADOPTION_GUIDE_ROUTES.politiqueVerification)
              )
            }
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <p className="cg-hint">
        Choisissez une politique dans la liste ou sélectionnez « Autre » pour saisir les informations d&apos;une
        nouvelle politique publique.
      </p>
      <PolitiquePubliqueBlock
        ref={politiqueRef}
        layout="problematiques"
        sectionClassName="prob-form-block"
        idPrefix="adoption-guide-politique"
        initialPolitiquePubliqueId={initialPolitiqueId}
      />
    </AdoptionGuideShell>
  );
}
