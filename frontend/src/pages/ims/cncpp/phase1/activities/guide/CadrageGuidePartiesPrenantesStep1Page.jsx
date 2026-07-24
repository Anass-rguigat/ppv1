import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import PartiesPrenantesStep1 from "../parties-prenantes/PartiesPrenantesStep1";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuidePartiesPrenantesStep1Page() {
  const navigate = useNavigate();

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.gouvernanceVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.gouvernanceVerification, { replace: true });
    }
  }, [navigate]);

  return (
    <CadrageGuideShell
      activeStep="pp-1"
      contentWidth="full"
      title="Cartographie des parties prenantes"
      subtitle="Identifiez et analysez les acteurs concernés par la politique publique."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.gouvernanceVerification)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(CADRAGE_GUIDE_ROUTES.gouvernanceVerification)}
          >
            <ArrowLeft size={16} />
            Retour
          </button>
          <button type="button" className="cg-btn primary" onClick={() => navigate(CADRAGE_GUIDE_ROUTES.ppStep2)}>
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <p className="cg-hint" style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <Users size={18} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>
          Étape 1 sur 3 — familiarisez-vous avec la cartographie des parties prenantes avant de passer au formulaire.
        </span>
      </p>
      <PartiesPrenantesStep1 />
    </CadrageGuideShell>
  );
}
