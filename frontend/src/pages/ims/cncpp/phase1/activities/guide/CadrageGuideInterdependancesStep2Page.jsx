import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCncppFormNav } from "../../../../../../ims/cncppFormNav";
import InterdependancesStep2 from "../interdependances/InterdependancesStep2";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideInterdependancesStep2Page() {
  const navigate = useNavigate();
  const { canWrite, goFormOrList } = useCncppFormNav();

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.champVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.champApplicationVerification, { replace: true });
    }
  }, [navigate]);

  return (
    <CadrageGuideShell
      activeStep="interdep-2"
      contentWidth="full"
      title="La première étude des interdépendances"
      subtitle="En phase de cadrage, positionnez les objectifs de la nouvelle politique par rapport aux politiques existantes afin d'éviter toute redondance."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.interdepStep1)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(CADRAGE_GUIDE_ROUTES.interdepStep1)}
          >
            <ArrowLeft size={16} />
            Retour
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => goFormOrList(CADRAGE_GUIDE_ROUTES.interdepForm, "interdependances")}
          >
            {canWrite ? "Suivant" : "Voir les saisies"}
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <div className="cg-interdep-step2" style={{ width: "100%" }}>
        <InterdependancesStep2 />
      </div>
    </CadrageGuideShell>
  );
}
