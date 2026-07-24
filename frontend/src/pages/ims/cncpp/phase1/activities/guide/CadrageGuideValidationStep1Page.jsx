import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ValidationCadrageStep1 from "../validation-cadrage/ValidationCadrageStep1";
import CadrageGuideShell from "./CadrageGuideShell";
import {
  ValidationCadrageGuideContentStyles,
  ValidationCadrageGuideStep1Header,
} from "./ValidationCadrageGuidePanels";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideValidationStep1Page() {
  const navigate = useNavigate();

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.objectifsVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.objectifsVerification, { replace: true });
    }
  }, [navigate]);

  return (
    <CadrageGuideShell
      activeStep="validation-1"
      contentWidth="validation"
      title="Modèle de la note de cadrage"
      subtitle="Étape 1 de la validation du cadrage — les 9 sections du modèle (schéma identique à la validation du cadrage)."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.objectifsVerification)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(CADRAGE_GUIDE_ROUTES.objectifsVerification)}
          >
            <ArrowLeft size={16} />
            Retour
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => navigate(CADRAGE_GUIDE_ROUTES.validationStep2)}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <ValidationCadrageGuideContentStyles />
      <div className="vcg-validation-panel">
        <ValidationCadrageGuideStep1Header />
        <ValidationCadrageStep1 />
      </div>
    </CadrageGuideShell>
  );
}
