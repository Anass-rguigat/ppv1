import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PolitiquePubliqueBlock from "../../../../phase1/activities/PolitiquePubliqueBlock";
import ElaborationGuideShell from "./ElaborationGuideShell";
import { ELABORATION_GUIDE_PHASE2_HOME, ELABORATION_GUIDE_ROUTES } from "./elaborationGuideConstants";
import { loadElaborationGuideDraft } from "./elaborationGuideDraft";
import { persistElaborationGuidePolitiqueStep } from "./elaborationGuidePolitiqueShared";

export default function ElaborationGuidePolitiquePage() {
  const navigate = useNavigate();
  const politiqueRef = useRef(null);
  const [initialPolitiqueId, setInitialPolitiqueId] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const draft = loadElaborationGuideDraft();
    if (draft.politiquePubliqueId != null) {
      setInitialPolitiqueId(draft.politiquePubliqueId);
    }
    setReady(true);
  }, []);

  if (!ready) return null;

  return (
    <ElaborationGuideShell
      activeStep="politique"
      title="Politique publique"
      subtitle="Sélectionnez une politique existante ou créez-en une nouvelle via « Autre », puis passez à la vérification."
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(ELABORATION_GUIDE_PHASE2_HOME)}
          >
            <ArrowLeft size={16} />
            Retour à la phase 2
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() =>
              void persistElaborationGuidePolitiqueStep(politiqueRef, () =>
                navigate(ELABORATION_GUIDE_ROUTES.politiqueVerification)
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
        idPrefix="elaboration-guide-politique"
        initialPolitiquePubliqueId={initialPolitiqueId}
      />
    </ElaborationGuideShell>
  );
}
