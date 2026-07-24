import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, ClipboardCheck, PencilLine } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canWriteCncppForm } from "../../../../../../ims/cncppFormNav";
import {
  createPhase1Submission,
  getPhase1Submission,
  updatePhase1Submission,
} from "../../../../../../ims/phase1Api";
import { phase1DetailDisplayPayload } from "../_shared/phase1DetailViewPrimitives";
import ProblematiquesDetailView from "../problematiques/ProblematiquesDetailView";
import {
  buildPhase1CreateBodyFromBridge,
  BRIDGE_ACTIVITY,
  isProblematiquesContenuEffectivelyEmpty,
  phase1SubmissionPayloadUnchanged,
  pickProblematiquesContenu,
  PHASE1_EMPTY_FORM_TOAST,
} from "../validationProblematiquesBridge";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadGuidePolitiqueForDisplay } from "./cadrageGuidePolitiqueLoader";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideObjectifsVerificationPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [draft, setDraft] = useState(() => loadCadrageGuideDraft());
  const [politiqueRow, setPolitiqueRow] = useState(null);
  const [existingDetail, setExistingDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const canWriteForm = canWriteCncppForm(user, existingDetail);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.politiqueVerified || d.politiquePubliqueId == null || !d.contenu) {
      navigate(CADRAGE_GUIDE_ROUTES.objectifs, { replace: true });
      return;
    }
    setDraft(d);

    let cancelled = false;
    setLoading(true);

    const sidRaw = d.existingProblematiquesSubmissionId;
    const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
    const detailPromise =
      !Number.isNaN(sidNum)
        ? getPhase1Submission(BRIDGE_ACTIVITY.PROBLEMATIQUES, sidNum)
            .then((detail) => {
              if (!cancelled) setExistingDetail(detail);
            })
            .catch(() => {})
        : Promise.resolve();

    Promise.all([
      loadGuidePolitiqueForDisplay(d)
        .then(({ politique }) => {
          if (!cancelled) setPolitiqueRow(politique);
        })
        .catch(() => {
          if (!cancelled) toast.error("Impossible de charger la politique publique.");
        }),
      detailPromise,
    ]).finally(() => {
      if (!cancelled) setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  const validationPayload = useMemo(() => {
    const contenu = pickProblematiquesContenu(draft.contenu);
    return {
      politiquePubliqueId: draft.politiquePubliqueId,
      noteCadrage: contenu,
      notesCadrage: [contenu],
    };
  }, [draft]);

  const displayPayload = useMemo(
    () =>
      phase1DetailDisplayPayload({
        payload: { contenu: pickProblematiquesContenu(draft.contenu) },
        politique: politiqueRow
          ? {
              id: politiqueRow.id,
              title: politiqueRow.title,
              policyMeta: politiqueRow.policyMeta,
            }
          : null,
      }),
    [draft.contenu, politiqueRow]
  );

  const handleSuivantReadOnly = () => {
    saveCadrageGuideDraft({ objectifsVerified: true });
    navigate(CADRAGE_GUIDE_ROUTES.validationStep1);
  };

  const handleVerifier = async () => {
    const contenu = pickProblematiquesContenu(draft.contenu);
    if (isProblematiquesContenuEffectivelyEmpty(contenu)) {
      toast.error(PHASE1_EMPTY_FORM_TOAST.problematiques);
      return;
    }

    setSaving(true);
    try {
      const body = buildPhase1CreateBodyFromBridge(BRIDGE_ACTIVITY.PROBLEMATIQUES, validationPayload);
      const sidRaw = draft.existingProblematiquesSubmissionId;
      const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
      const hasSid = !Number.isNaN(sidNum);

      let wrote = false;
      if (hasSid) {
        const detail = await getPhase1Submission(BRIDGE_ACTIVITY.PROBLEMATIQUES, sidNum);
        if (phase1SubmissionPayloadUnchanged(BRIDGE_ACTIVITY.PROBLEMATIQUES, detail, body)) {
          wrote = false;
        } else {
          await updatePhase1Submission(BRIDGE_ACTIVITY.PROBLEMATIQUES, sidNum, body);
          wrote = true;
        }
      } else {
        await createPhase1Submission(BRIDGE_ACTIVITY.PROBLEMATIQUES, body);
        wrote = true;
      }

      saveCadrageGuideDraft({ objectifsVerified: true });

      if (wrote) {
        toast.success(hasSid ? "Problématiques et objectifs mis à jour." : "Problématiques et objectifs enregistrés.");
      } else {
        toast.message("Aucune modification détectée — données déjà enregistrées.");
      }

      navigate(CADRAGE_GUIDE_ROUTES.validationStep1);
    } catch (e) {
      toast.error(e.message || "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <CadrageGuideShell
      activeStep="objectifs-verify"
      title="Vérifier les objectifs"
      subtitle="Contrôlez la saisie des quatre sections avant l'enregistrement définitif."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.objectifs)}
      footer={
        <>
          {canWriteForm ? (
            <button
              type="button"
              className="cg-btn secondary"
              disabled={saving}
              onClick={() => navigate(CADRAGE_GUIDE_ROUTES.objectifs)}
            >
              <PencilLine size={16} />
              Retour pour corriger
            </button>
          ) : null}
          {canWriteForm ? (
            <button
              type="button"
              className="cg-btn primary"
              disabled={saving || loading}
              onClick={() => void handleVerifier()}
            >
              <ClipboardCheck size={16} />
              {saving ? "Enregistrement…" : "Vérifier et enregistrer"}
            </button>
          ) : (
            <button
              type="button"
              className="cg-btn primary"
              disabled={loading}
              onClick={handleSuivantReadOnly}
            >
              Suivant
              <ArrowRight size={16} />
            </button>
          )}
        </>
      }
    >
      <p className="cg-hint">
        Vérifiez la politique publique liée, puis l&apos;énoncé de l&apos;enjeu, les interventions passées, les
        conséquences de l&apos;inaction et les objectifs principaux. Utilisez « Retour pour corriger » si une section
        doit être modifiée.
      </p>
      <div className="cg-verify-panel">
        {loading ? (
          <p style={{ margin: 0, color: "#64748b", fontSize: 14 }}>Chargement…</p>
        ) : (
          <ProblematiquesDetailView payload={displayPayload} />
        )}
      </div>
    </CadrageGuideShell>
  );
}
