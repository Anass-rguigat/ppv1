import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCncppFormNav } from "../../../../../../ims/cncppFormNav";
import PartiesPrenantesStep2 from "../parties-prenantes/PartiesPrenantesStep2";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuidePartiesPrenantesStep2Page() {
  const navigate = useNavigate();
  const { canWrite, goFormOrList } = useCncppFormNav();

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.gouvernanceVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.gouvernanceVerification, { replace: true });
    }
  }, [navigate]);

  return (
    <CadrageGuideShell
      activeStep="pp-2"
      contentWidth="full"
      title="Analyse des parties prenantes"
      subtitle="Comprenez les rôles, contributions et niveaux d'implication des acteurs."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.ppStep1)}
      footer={
        <>
          <button type="button" className="cg-btn secondary" onClick={() => navigate(CADRAGE_GUIDE_ROUTES.ppStep1)}>
            <ArrowLeft size={16} />
            Retour
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => goFormOrList(CADRAGE_GUIDE_ROUTES.ppForm, "parties-prenantes")}
          >
            {canWrite ? "Suivant" : "Voir les saisies"}
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <PartiesPrenantesStep2 />
    </CadrageGuideShell>
  );
}
