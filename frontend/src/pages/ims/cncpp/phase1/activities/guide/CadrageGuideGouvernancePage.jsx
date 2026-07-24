import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../../../ims/AuthContext";
import {
  canWriteCncppNoteSection,
  VCD_GOUVERNANCE_KEYS,
} from "../../../../../../ims/cncppFormNav";
import { getPhase1Submission, getPolitiqueCadrageContext } from "../../../../../../ims/phase1Api";
import { BRIDGE_ACTIVITY, submissionIdFromCadrageContext } from "../validationProblematiquesBridge";
import CadrageGuideGouvernanceForm from "./CadrageGuideGouvernanceForm";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";
import { emptyGouvernanceNote, pickGouvernanceNote } from "./cadrageGuideValidationHelpers";

export default function CadrageGuideGouvernancePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [gouvernanceNote, setGouvernanceNote] = useState(() => emptyGouvernanceNote());
  const [existingDetail, setExistingDetail] = useState(null);
  const [ready, setReady] = useState(false);

  const canWriteForm = canWriteCncppNoteSection(user, existingDetail, VCD_GOUVERNANCE_KEYS);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.interdependancesVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.interdepPdf, { replace: true });
      return;
    }

    let cancelled = false;
    (async () => {
      let next = emptyGouvernanceNote();
      let detail = null;
      if (d.gouvernanceNote && typeof d.gouvernanceNote === "object") {
        next = pickGouvernanceNote(d.gouvernanceNote);
      }
      try {
        const ctx = await getPolitiqueCadrageContext(d.politiquePubliqueId);
        if (cancelled) return;
        const merged =
          ctx?.validationPayload?.noteCadrage ??
          (Array.isArray(ctx?.validationPayload?.notesCadrage)
            ? ctx.validationPayload.notesCadrage[0]
            : null) ??
          ctx?.submissions?.["validation-cadrage"]?.payload?.notesCadrage?.[0];
        if (!(d.gouvernanceNote && typeof d.gouvernanceNote === "object") && merged && typeof merged === "object") {
          next = pickGouvernanceNote(merged);
        }
        const vcdSid = submissionIdFromCadrageContext(ctx, "validation-cadrage");
        if (vcdSid != null) {
          saveCadrageGuideDraft({ existingValidationCadrageSubmissionId: vcdSid });
          try {
            detail = await getPhase1Submission(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, vcdSid);
          } catch {
            detail = null;
          }
        }
      } catch {
        /* brouillon local uniquement */
      }
      if (!cancelled) {
        setGouvernanceNote(next);
        setExistingDetail(detail);
        setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleSuivant = () => {
    // Toujours persister la saisie locale pour la page de vérification
    // (même si la section est déjà verrouillée côté serveur).
    saveCadrageGuideDraft({
      gouvernanceNote: pickGouvernanceNote(gouvernanceNote),
      ...(canWriteForm ? { gouvernanceVerified: false } : {}),
    });
    navigate(CADRAGE_GUIDE_ROUTES.gouvernanceVerification);
  };

  if (!ready) return null;

  return (
    <CadrageGuideShell
      activeStep="gouvernance"
      title="Mise en œuvre et gouvernance"
      subtitle="Renseignez le pilotage, la coordination et les acteurs associés (section 7 de la note de cadrage)."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.validationFinaleStep2)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(CADRAGE_GUIDE_ROUTES.validationFinaleStep2)}
          >
            <ArrowLeft size={16} />
            Retour
          </button>
          <button type="button" className="cg-btn primary" onClick={handleSuivant}>
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <CadrageGuideGouvernanceForm
        value={gouvernanceNote}
        onChange={canWriteForm ? setGouvernanceNote : undefined}
        readOnly={!canWriteForm}
      />
    </CadrageGuideShell>
  );
}
