import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight, ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";
import RisquesStep1 from "../risques/RisquesStep1";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideRisquesStep1Page() {
  const navigate = useNavigate();

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.partiesPrenantesVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.ppPdf, { replace: true });
    }
  }, [navigate]);

  return (
    <CadrageGuideShell
      activeStep="risques-1"
      contentWidth="full"
      title="Identification des risques"
      subtitle="Identifiez les risques de différentes natures qui peuvent affecter la politique publique à chaque phase de son cycle de vie."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.ppPdf)}
      footer={
        <>
          <button type="button" className="cg-btn secondary" onClick={() => navigate(CADRAGE_GUIDE_ROUTES.ppPdf)}>
            <ArrowLeft size={16} />
            Retour
          </button>
          <button type="button" className="cg-btn primary" onClick={() => navigate(CADRAGE_GUIDE_ROUTES.risquesStep2)}>
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <p className="cg-hint" style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <ShieldAlert size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>Étape 1 sur 3 — familiarisez-vous avec l&apos;identification des risques avant le formulaire.</span>
      </p>
      <RisquesStep1 />
    </CadrageGuideShell>
  );
}
