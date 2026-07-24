import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canWriteCncppForm } from "../../../../../../ims/cncppFormNav";
import { getPhase1Submission, getPolitiqueCadrageContext } from "../../../../../../ims/phase1Api";
import PartiesPrenantesStep3 from "../parties-prenantes/PartiesPrenantesStep3";
import {
  isPhase1MatrixPayloadEffectivelyEmpty,
  PHASE1_EMPTY_FORM_TOAST,
  submissionIdFromCadrageContext,
} from "../validationProblematiquesBridge";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuidePartiesPrenantesFormPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const step3Ref = useRef(null);
  const [initialMatrice, setInitialMatrice] = useState(null);
  const [matriceKey, setMatriceKey] = useState(0);
  const [existingDetail, setExistingDetail] = useState(null);

  const canWriteForm = canWriteCncppForm(user, existingDetail);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.gouvernanceVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.gouvernanceVerification, { replace: true });
      return;
    }

    const hasDraftParties =
      Array.isArray(d.partiesPrenantesParties) && d.partiesPrenantesParties.length > 0;
    if (hasDraftParties) {
      setInitialMatrice({ parties: d.partiesPrenantesParties });
      setMatriceKey((k) => k + 1);
    }

    let cancelled = false;

    const loadExistingDetail = async (sid) => {
      if (sid == null || sid === "") return;
      try {
        const detail = await getPhase1Submission("parties-prenantes", sid);
        if (!cancelled) setExistingDetail(detail);
      } catch {
        /* ignore */
      }
    };

    const draftSid = d.existingPartiesPrenantesSubmissionId;
    if (draftSid != null && draftSid !== "") {
      void loadExistingDetail(draftSid);
    }

    const needsSubmissionId = draftSid == null || draftSid === "";
    if (!needsSubmissionId && hasDraftParties) {
      return () => {
        cancelled = true;
      };
    }

    (async () => {
      try {
        const data = await getPolitiqueCadrageContext(d.politiquePubliqueId);
        if (cancelled) return;

        const sid = submissionIdFromCadrageContext(data, "parties-prenantes");
        if (sid != null) {
          saveCadrageGuideDraft({ existingPartiesPrenantesSubmissionId: sid });
          await loadExistingDetail(sid);
        }

        if (!hasDraftParties) {
          const rows = data?.submissions?.["parties-prenantes"]?.payload?.parties;
          if (Array.isArray(rows) && rows.length > 0) {
            setInitialMatrice({ parties: rows });
            setMatriceKey((k) => k + 1);
            saveCadrageGuideDraft({ partiesPrenantesParties: rows });
          }
        }
      } catch {
        if (!cancelled) toast.error("Impossible de charger les parties prenantes existantes.");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const goVerification = (parties) => {
    if (Array.isArray(parties) && parties.length > 0) {
      saveCadrageGuideDraft({
        partiesPrenantesParties: parties,
        partiesPrenantesVerified: false,
        documentCadrageVerified: false,
      });
    }
    navigate(CADRAGE_GUIDE_ROUTES.ppVerification);
  };

  const handleSuivant = () => {
    if (!canWriteForm) {
      const payload = step3Ref.current?.getPayload?.();
      const fromPayload = Array.isArray(payload?.parties) ? payload.parties : null;
      const fromDraft = loadCadrageGuideDraft().partiesPrenantesParties;
      const parties =
        fromPayload && fromPayload.length > 0
          ? fromPayload
          : Array.isArray(fromDraft)
            ? fromDraft
            : [];
      goVerification(parties);
      return;
    }

    const payload = step3Ref.current?.getPayload?.();
    if (!payload) {
      toast.error("Formulaire indisponible");
      return;
    }
    if (isPhase1MatrixPayloadEffectivelyEmpty("parties-prenantes", payload)) {
      toast.error(PHASE1_EMPTY_FORM_TOAST["parties-prenantes"]);
      return;
    }

    const parties = Array.isArray(payload.parties) ? payload.parties : [];
    toast.message("Vérifiez le récapitulatif avant l'enregistrement définitif.");
    goVerification(parties);
  };

  return (
    <CadrageGuideShell
      activeStep="pp-form"
      title="Formulaire des parties prenantes"
      subtitle="Formalisez les parties prenantes identifiées pour mettre à jour la matrice institutionnelle."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.ppStep2)}
      footer={
        <>
          <button type="button" className="cg-btn secondary" onClick={() => navigate(CADRAGE_GUIDE_ROUTES.ppStep2)}>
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
      <PartiesPrenantesStep3
        ref={step3Ref}
        key={`guide-pp-${matriceKey}`}
        initialPayloadKey={`guide-pp-${matriceKey}`}
        initialPayload={initialMatrice}
        readOnly={!canWriteForm}
      />
    </CadrageGuideShell>
  );
}
