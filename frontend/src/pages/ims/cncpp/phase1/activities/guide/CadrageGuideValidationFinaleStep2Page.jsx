import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ValidationCadrageStep2 from "../validation-cadrage/ValidationCadrageStep2";
import CadrageGuideShell from "./CadrageGuideShell";
import {
  ValidationCadrageGuideContentStyles,
  ValidationCadrageGuideStep2Header,
} from "./ValidationCadrageGuidePanels";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideValidationFinaleStep2Page() {
  const navigate = useNavigate();

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.interdependancesVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.interdepPdf, { replace: true });
    }
  }, [navigate]);

  return (
    <CadrageGuideShell
      activeStep="validation-finale-2"
      contentWidth="validation"
      title="Objectifs par section"
      subtitle="Reprise de l'étape 2 — les 9 sections détaillées de la validation du cadrage."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.validationFinaleStep1)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(CADRAGE_GUIDE_ROUTES.validationFinaleStep1)}
          >
            <ArrowLeft size={16} />
            Retour
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => navigate(CADRAGE_GUIDE_ROUTES.gouvernance)}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <ValidationCadrageGuideContentStyles />
      <div className="vcg-validation-panel">
        <ValidationCadrageGuideStep2Header />
        <ValidationCadrageStep2 />
      </div>
    </CadrageGuideShell>
  );
}
