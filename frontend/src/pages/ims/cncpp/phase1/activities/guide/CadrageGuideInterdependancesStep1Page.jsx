import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight, Network } from "lucide-react";
import { useNavigate } from "react-router-dom";
import InterdependancesStep1 from "../interdependances/InterdependancesStep1";
import { INTERDEP_STEP1_GUIDE_STYLES } from "../interdependances/interdependancesStep1GuideStyles";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideInterdependancesStep1Page() {
  const navigate = useNavigate();

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.champVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.champApplicationVerification, { replace: true });
    }
  }, [navigate]);

  return (
    <CadrageGuideShell
      activeStep="interdep-1"
      contentWidth="full"
      title="Cartographie des interdépendances"
      subtitle="La cartographie expose les synergies, conflits ou chevauchements potentiels entre politiques et sera modélisée par une carte thermique."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.champApplicationVerification)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(CADRAGE_GUIDE_ROUTES.champApplicationVerification)}
          >
            <ArrowLeft size={16} />
            Retour
          </button>
          <button
            type="button"
            className="cg-btn primary"
            onClick={() => navigate(CADRAGE_GUIDE_ROUTES.interdepStep2)}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <p className="cg-hint" style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <Network size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          Étape 1 sur 3 de la matrice d&apos;interdépendance — familiarisez-vous avec les objectifs et la structure de
          la cartographie avant de passer à l&apos;étude préliminaire.
        </span>
      </p>
      <style>{INTERDEP_STEP1_GUIDE_STYLES}</style>
      <div className="main-content step1-grid cg-interdep-step1">
        <InterdependancesStep1 />
      </div>
    </CadrageGuideShell>
  );
}

