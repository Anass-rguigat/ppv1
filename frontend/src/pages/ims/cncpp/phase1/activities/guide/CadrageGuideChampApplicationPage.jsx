import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../../../../ims/AuthContext";
import {
  canWriteCncppNoteSection,
  VCD_CHAMP_APPLICATION_KEYS,
} from "../../../../../../ims/cncppFormNav";
import { getPhase1Submission, getPolitiqueCadrageContext } from "../../../../../../ims/phase1Api";
import { BRIDGE_ACTIVITY, submissionIdFromCadrageContext } from "../validationProblematiquesBridge";
import CadrageGuideChampApplicationForm from "./CadrageGuideChampApplicationForm";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";
import {
  emptyChampApplicationNote,
  pickChampApplicationNote,
} from "./cadrageGuideValidationHelpers";

export default function CadrageGuideChampApplicationPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [champNote, setChampNote] = useState(() => emptyChampApplicationNote());
  const [existingDetail, setExistingDetail] = useState(null);
  const [ready, setReady] = useState(false);

  const canWriteForm = canWriteCncppNoteSection(user, existingDetail, VCD_CHAMP_APPLICATION_KEYS);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.objectifsVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.objectifsVerification, { replace: true });
      return;
    }

    let cancelled = false;
    (async () => {
      let next = emptyChampApplicationNote();
      let detail = null;
      if (d.champApplication && typeof d.champApplication === "object") {
        next = pickChampApplicationNote(d.champApplication);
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
        if (!(d.champApplication && typeof d.champApplication === "object") && merged && typeof merged === "object") {
          next = pickChampApplicationNote(merged);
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
        setChampNote(next);
        setExistingDetail(detail);
        setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleSuivant = () => {
    if (canWriteForm) {
      saveCadrageGuideDraft({
        champApplication: pickChampApplicationNote(champNote),
        champVerified: false,
      });
    }
    navigate(CADRAGE_GUIDE_ROUTES.champApplicationVerification);
  };

  if (!ready) return null;

  return (
    <CadrageGuideShell
      activeStep="champ-application"
      title="Champ d'application"
      subtitle="Renseignez le périmètre de la politique publique (section 5 de la note de cadrage)."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.validationStep2)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(CADRAGE_GUIDE_ROUTES.validationStep2)}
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
      <CadrageGuideChampApplicationForm
        value={champNote}
        onChange={canWriteForm ? setChampNote : undefined}
        readOnly={!canWriteForm}
      />
    </CadrageGuideShell>
  );
}
