import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canWriteCncppForm } from "../../../../../../ims/cncppFormNav";
import { getPhase1Submission, getPolitiqueCadrageContext } from "../../../../../../ims/phase1Api";
import ProblematiquesFormStep from "../problematiques/ProblematiquesFormStep";
import { emptyProblematiquesContenu } from "../policyMetaConstants";
import {
  isProblematiquesContenuEffectivelyEmpty,
  PHASE1_EMPTY_FORM_TOAST,
  pickProblematiquesContenu,
  submissionIdFromCadrageContext,
} from "../validationProblematiquesBridge";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideObjectifsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const formRef = useRef(null);
  const [contenuSeed, setContenuSeed] = useState(null);
  const [contenuKey, setContenuKey] = useState("guide");
  const [ready, setReady] = useState(false);
  const [existingDetail, setExistingDetail] = useState(null);

  const canWriteForm = canWriteCncppForm(user, existingDetail);

  useEffect(() => {
    const draft = loadCadrageGuideDraft();
    if (!draft.politiqueVerified || draft.politiquePubliqueId == null) {
      navigate(CADRAGE_GUIDE_ROUTES.politique, { replace: true });
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const ctx = await getPolitiqueCadrageContext(draft.politiquePubliqueId);
        if (cancelled) return;
        const raw = ctx?.submissions?.problematiques?.payload?.contenu;
        const merged = {
          ...emptyProblematiquesContenu(),
          ...pickProblematiquesContenu(raw && typeof raw === "object" ? raw : {}),
        };
        const fromDraft =
          draft.contenu && typeof draft.contenu === "object"
            ? { ...emptyProblematiquesContenu(), ...pickProblematiquesContenu(draft.contenu) }
            : merged;
        setContenuSeed(fromDraft);
        setContenuKey(`guide-${draft.politiquePubliqueId}`);
        const sid = submissionIdFromCadrageContext(ctx, "problematiques");
        const resolvedSid = sid ?? draft.existingProblematiquesSubmissionId;
        saveCadrageGuideDraft({
          existingProblematiquesSubmissionId: resolvedSid,
        });
        if (resolvedSid != null && resolvedSid !== "") {
          try {
            const detail = await getPhase1Submission("problematiques", resolvedSid);
            if (!cancelled) setExistingDetail(detail);
          } catch {
            /* ignore */
          }
        }
      } catch {
        if (!cancelled) {
          setContenuSeed(
            draft.contenu
              ? { ...emptyProblematiquesContenu(), ...pickProblematiquesContenu(draft.contenu) }
              : emptyProblematiquesContenu()
          );
          const sid = draft.existingProblematiquesSubmissionId;
          if (sid != null && sid !== "") {
            try {
              const detail = await getPhase1Submission("problematiques", sid);
              if (!cancelled) setExistingDetail(detail);
            } catch {
              /* ignore */
            }
          }
        }
      } finally {
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const handleSuivant = () => {
    if (!canWriteForm) {
      const payload = formRef.current?.getPayload?.();
      const draftContenu = loadCadrageGuideDraft().contenu;
      const contenu =
        payload?.contenu != null
          ? pickProblematiquesContenu(payload.contenu)
          : draftContenu
            ? pickProblematiquesContenu(draftContenu)
            : null;
      if (contenu) {
        saveCadrageGuideDraft({
          contenu,
          objectifsVerified: false,
        });
      }
      navigate(CADRAGE_GUIDE_ROUTES.objectifsVerification);
      return;
    }

    const payload = formRef.current?.getPayload?.();
    if (!payload?.contenu) {
      toast.error("Formulaire indisponible");
      return;
    }
    if (isProblematiquesContenuEffectivelyEmpty(payload.contenu)) {
      toast.error(PHASE1_EMPTY_FORM_TOAST.problematiques);
      return;
    }

    saveCadrageGuideDraft({
      contenu: pickProblematiquesContenu(payload.contenu),
      objectifsVerified: false,
    });
    navigate(CADRAGE_GUIDE_ROUTES.objectifsVerification);
  };

  if (!ready) return null;

  return (
    <CadrageGuideShell
      activeStep="objectifs"
      title="Problématiques et objectifs"
      subtitle="Renseignez l'énoncé de l'enjeu, les interventions passées, les conséquences de l'inaction et les objectifs principaux."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.politiqueVerification)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate(CADRAGE_GUIDE_ROUTES.politique)}
          >
            <ArrowLeft size={16} />
            Retour au formulaire politique
          </button>
          <button type="button" className="cg-btn primary" onClick={handleSuivant}>
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <p className="cg-hint">
        Les quatre sections ci-dessous structurent les objectifs de la politique publique sélectionnée. Vous pourrez
        les vérifier à l&apos;étape suivante avant enregistrement.
      </p>
      <ProblematiquesFormStep
        ref={formRef}
        initialContenu={contenuSeed ?? undefined}
        initialDataKey={contenuKey}
        readOnly={!canWriteForm}
      />
    </CadrageGuideShell>
  );
}
