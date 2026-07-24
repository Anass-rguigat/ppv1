import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCncppFormNav } from "../../../../../../ims/cncppFormNav";
import RisquesStep2 from "../risques/RisquesStep2";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideRisquesStep2Page() {
  const navigate = useNavigate();
  const { canWrite, goFormOrList } = useCncppFormNav();

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.partiesPrenantesVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.ppPdf, { replace: true });
    }
  }, [navigate]);

  return (
    <CadrageGuideShell
      activeStep="risques-2"
      contentWidth="full"
      title="Cotation des risques"
      subtitle="Chaque risque doit faire l'objet d'une cote fondée sur l'impact et les conséquences négatives non intentionnelles."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.risquesStep1)}
      footer={
        <>
          <button type="button" className="cg-btn secondary" onClick={() => navigate(CADRAGE_GUIDE_ROUTES.risquesStep1)}>
            <ArrowLeft size={16} />
            Retour
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => goFormOrList(CADRAGE_GUIDE_ROUTES.risquesForm, "risques")}
          >
            {canWrite ? "Suivant" : "Voir les saisies"}
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <RisquesStep2 />
    </CadrageGuideShell>
  );
}
