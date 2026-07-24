import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canWriteCncppForm } from "../../../../../../ims/cncppFormNav";
import { getPhase1Submission, getPolitiqueCadrageContext } from "../../../../../../ims/phase1Api";
import InterdependancesStep3 from "../interdependances/InterdependancesStep3";
import {
  isPhase1MatrixPayloadEffectivelyEmpty,
  PHASE1_EMPTY_FORM_TOAST,
  submissionIdFromCadrageContext,
} from "../validationProblematiquesBridge";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideInterdependancesFormPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const step3Ref = useRef(null);
  const [initialMatrice, setInitialMatrice] = useState(null);
  const [matriceKey, setMatriceKey] = useState(0);
  const [existingDetail, setExistingDetail] = useState(null);

  const canWriteForm = canWriteCncppForm(user, existingDetail);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.champVerified || d.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.champApplicationVerification, { replace: true });
      return;
    }

    const hasDraftEntries =
      Array.isArray(d.interdependancesEntries) && d.interdependancesEntries.length > 0;
    if (hasDraftEntries) {
      setInitialMatrice({ entries: d.interdependancesEntries });
      setMatriceKey((k) => k + 1);
    }

    let cancelled = false;

    const loadExistingDetail = async (sid) => {
      if (sid == null || sid === "") return;
      try {
        const detail = await getPhase1Submission("interdependances", sid);
        if (!cancelled) setExistingDetail(detail);
      } catch {
        /* ignore — treat as no existing detail */
      }
    };

    const draftSid = d.existingInterdependancesSubmissionId;
    if (draftSid != null && draftSid !== "") {
      void loadExistingDetail(draftSid);
    }

    const needsSubmissionId = draftSid == null || draftSid === "";
    if (!needsSubmissionId && hasDraftEntries) {
      return () => {
        cancelled = true;
      };
    }

    (async () => {
      try {
        const data = await getPolitiqueCadrageContext(d.politiquePubliqueId);
        if (cancelled) return;

        const sid = submissionIdFromCadrageContext(data, "interdependances");
        if (sid != null) {
          saveCadrageGuideDraft({ existingInterdependancesSubmissionId: sid });
          await loadExistingDetail(sid);
        }

        if (!hasDraftEntries) {
          const ent = data?.submissions?.interdependances?.payload?.entries;
          if (Array.isArray(ent) && ent.length > 0) {
            setInitialMatrice({ entries: ent });
            setMatriceKey((k) => k + 1);
            saveCadrageGuideDraft({ interdependancesEntries: ent });
          }
        }
      } catch {
        if (!cancelled) toast.error("Impossible de charger les interdépendances existantes.");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const goVerification = (entries) => {
    if (Array.isArray(entries) && entries.length > 0) {
      saveCadrageGuideDraft({
        interdependancesEntries: entries,
        interdependancesVerified: false,
        documentCadrageVerified: false,
      });
    }
    navigate(CADRAGE_GUIDE_ROUTES.interdepVerification);
  };

  const handleEnregistrer = () => {
    const payload = step3Ref.current?.getPayload?.();
    if (!payload) {
      toast.error("Formulaire indisponible");
      return;
    }
    if (isPhase1MatrixPayloadEffectivelyEmpty("interdependances", payload)) {
      toast.error(PHASE1_EMPTY_FORM_TOAST.interdependances);
      return;
    }

    const entries = Array.isArray(payload.entries) ? payload.entries : [];
    toast.message("Vérifiez le récapitulatif avant l'enregistrement définitif.");
    goVerification(entries);
  };

  const handleSuivantReadOnly = () => {
    const payload = step3Ref.current?.getPayload?.();
    const entries = Array.isArray(payload?.entries)
      ? payload.entries
      : loadCadrageGuideDraft().interdependancesEntries;
    goVerification(Array.isArray(entries) ? entries : []);
  };

  return (
    <CadrageGuideShell
      activeStep="interdep-form"
      title="Formulaire d'analyse des interdépendances"
      subtitle="Formalisez les interdépendances identifiées lors de l'étude préalable pour mettre à jour la matrice institutionnelle."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.interdepStep2)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(CADRAGE_GUIDE_ROUTES.interdepStep2)}
          >
            <ArrowLeft size={16} />
            Retour
          </button>
          {canWriteForm ? (
            <button type="button" className="cg-btn primary" onClick={handleEnregistrer}>
              <Save size={16} />
              Enregistrer
            </button>
          ) : (
            <button type="button" className="cg-btn primary" onClick={handleSuivantReadOnly}>
              Suivant
              <ArrowRight size={16} />
            </button>
          )}
        </>
      }
    >
      <InterdependancesStep3
        ref={step3Ref}
        key={`guide-interdep-${matriceKey}`}
        initialPayloadKey={`guide-interdep-${matriceKey}`}
        initialPayload={initialMatrice}
        readOnly={!canWriteForm}
      />
    </CadrageGuideShell>
  );
}
