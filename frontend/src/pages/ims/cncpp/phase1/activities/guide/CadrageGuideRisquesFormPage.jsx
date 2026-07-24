import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canWriteCncppForm } from "../../../../../../ims/cncppFormNav";
import { getPhase1Submission, getPolitiqueCadrageContext } from "../../../../../../ims/phase1Api";
import RisquesStep3 from "../risques/RisquesStep3";
import { validateRisquesMatrixOnServer } from "../risques/risquesValidation";
import {
  isPhase1MatrixPayloadEffectivelyEmpty,
  PHASE1_EMPTY_FORM_TOAST,
  submissionIdFromCadrageContext,
} from "../validationProblematiquesBridge";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideRisquesFormPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const step3Ref = useRef(null);
  const [initialMatrice, setInitialMatrice] = useState(null);
  const [matriceKey, setMatriceKey] = useState(0);
  const [existingDetail, setExistingDetail] = useState(null);

  const canWriteForm = canWriteCncppForm(user, existingDetail);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.partiesPrenantesVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.ppPdf, { replace: true });
      return;
    }

    const hasDraftRisques = Array.isArray(d.risquesMatrice) && d.risquesMatrice.length > 0;
    if (hasDraftRisques) {
      setInitialMatrice({ risques: d.risquesMatrice });
      setMatriceKey((k) => k + 1);
    }

    let cancelled = false;

    const loadExistingDetail = async (sid) => {
      if (sid == null || sid === "") return;
      try {
        const detail = await getPhase1Submission("risques", sid);
        if (!cancelled) setExistingDetail(detail);
      } catch {
        /* ignore */
      }
    };

    const draftSid = d.existingRisquesSubmissionId;
    if (draftSid != null && draftSid !== "") {
      void loadExistingDetail(draftSid);
    }

    const needsSubmissionId = draftSid == null || draftSid === "";
    if (!needsSubmissionId && hasDraftRisques) {
      return () => {
        cancelled = true;
      };
    }

    (async () => {
      try {
        const data = await getPolitiqueCadrageContext(d.politiquePubliqueId);
        if (cancelled) return;

        const sid = submissionIdFromCadrageContext(data, "risques");
        if (sid != null) {
          saveCadrageGuideDraft({ existingRisquesSubmissionId: sid });
          await loadExistingDetail(sid);
        }

        if (!hasDraftRisques) {
          const rows = data?.submissions?.risques?.payload?.risques;
          if (Array.isArray(rows) && rows.length > 0) {
            setInitialMatrice({ risques: rows });
            setMatriceKey((k) => k + 1);
            saveCadrageGuideDraft({ risquesMatrice: rows });
          }
        }
      } catch {
        if (!cancelled) toast.error("Impossible de charger les risques existants.");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const goVerification = (risques) => {
    if (Array.isArray(risques) && risques.length > 0) {
      saveCadrageGuideDraft({
        risquesMatrice: risques,
        risquesVerified: false,
        documentCadrageVerified: false,
      });
    }
    navigate(CADRAGE_GUIDE_ROUTES.risquesVerification);
  };

  const handleSuivant = async () => {
    if (!canWriteForm) {
      const payload = step3Ref.current?.getPayload?.();
      const fromPayload = Array.isArray(payload?.risques) ? payload.risques : null;
      const fromDraft = loadCadrageGuideDraft().risquesMatrice;
      const risques =
        fromPayload && fromPayload.length > 0
          ? fromPayload
          : Array.isArray(fromDraft)
            ? fromDraft
            : [];
      goVerification(risques);
      return;
    }

    const payload = step3Ref.current?.getPayload?.();
    if (!payload) {
      toast.error("Formulaire indisponible");
      return;
    }
    if (isPhase1MatrixPayloadEffectivelyEmpty("risques", payload)) {
      toast.error(PHASE1_EMPTY_FORM_TOAST.risques);
      return;
    }
    const draft = loadCadrageGuideDraft();
    const valid = await validateRisquesMatrixOnServer(step3Ref, {
      ...payload,
      politiquePubliqueId: draft.politiquePubliqueId ?? undefined,
    });
    if (!valid) return;

    const risques = Array.isArray(payload.risques) ? payload.risques : [];
    toast.message("Vérifiez le récapitulatif avant l'enregistrement définitif.");
    goVerification(risques);
  };

  return (
    <CadrageGuideShell
      activeStep="risques-form"
      title="Formulaire de la matrice des risques"
      subtitle="Renseignez les risques identifiés : catégories, impact, probabilité et description."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.risquesStep2)}
      footer={
        <>
          <button type="button" className="cg-btn secondary" onClick={() => navigate(CADRAGE_GUIDE_ROUTES.risquesStep2)}>
            <ArrowLeft size={16} />
            Retour
          </button>
          <button type="button" className="cg-btn primary" onClick={() => void handleSuivant()}>
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <RisquesStep3
        ref={step3Ref}
        key={`guide-risques-${matriceKey}`}
        initialPayloadKey={`guide-risques-${matriceKey}`}
        initialPayload={initialMatrice}
        readOnly={!canWriteForm}
      />
    </CadrageGuideShell>
  );
}
