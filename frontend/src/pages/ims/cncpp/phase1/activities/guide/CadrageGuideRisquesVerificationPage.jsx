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
import RisquesDetailView from "../risques/RisquesDetailView";
import {
  BRIDGE_ACTIVITY,
  buildPhase1CreateBodyFromBridge,
  buildVerificationDisplayPayload,
  isPhase1MatrixPayloadEffectivelyEmpty,
  phase1SubmissionPayloadUnchanged,
  PHASE1_EMPTY_FORM_TOAST,
} from "../validationProblematiquesBridge";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadGuidePolitiqueForDisplay } from "./cadrageGuidePolitiqueLoader";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuideRisquesVerificationPage() {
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
    if (
      !d.partiesPrenantesVerified ||
      d.politiquePubliqueId == null ||
      !Array.isArray(d.risquesMatrice) ||
      d.risquesMatrice.length === 0
    ) {
      navigate(CADRAGE_GUIDE_ROUTES.risquesForm, { replace: true });
      return;
    }
    if (isPhase1MatrixPayloadEffectivelyEmpty("risques", { risques: d.risquesMatrice })) {
      navigate(CADRAGE_GUIDE_ROUTES.risquesForm, { replace: true });
      return;
    }
    setDraft(d);

    let cancelled = false;
    setLoading(true);

    const sidRaw = d.existingRisquesSubmissionId;
    const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
    const detailPromise =
      !Number.isNaN(sidNum)
        ? getPhase1Submission(BRIDGE_ACTIVITY.RISQUES, sidNum)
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

  const validationPayload = useMemo(
    () => ({
      politiquePubliqueId: draft.politiquePubliqueId,
      risquesMatrice: { risques: draft.risquesMatrice ?? [] },
    }),
    [draft]
  );

  const displayPayload = useMemo(() => {
    const base = buildVerificationDisplayPayload(BRIDGE_ACTIVITY.RISQUES, validationPayload);
    return phase1DetailDisplayPayload({
      payload: base,
      politique: politiqueRow
        ? {
            id: politiqueRow.id,
            title: politiqueRow.title,
            policyMeta: politiqueRow.policyMeta,
          }
        : null,
    });
  }, [validationPayload, politiqueRow]);

  const handleSuivantReadOnly = () => {
    navigate(CADRAGE_GUIDE_ROUTES.risquesPdf, { replace: true });
  };

  const handleVerifier = async () => {
    const risques = draft.risquesMatrice ?? [];
    if (isPhase1MatrixPayloadEffectivelyEmpty("risques", { risques })) {
      toast.error(PHASE1_EMPTY_FORM_TOAST.risques);
      return;
    }

    setSaving(true);
    try {
      const body = buildPhase1CreateBodyFromBridge(BRIDGE_ACTIVITY.RISQUES, validationPayload);
      const sidRaw = draft.existingRisquesSubmissionId;
      const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
      const hasSid = !Number.isNaN(sidNum);

      let saved;
      let wrote = false;
      if (hasSid) {
        const detail = await getPhase1Submission(BRIDGE_ACTIVITY.RISQUES, sidNum);
        if (phase1SubmissionPayloadUnchanged(BRIDGE_ACTIVITY.RISQUES, detail, body)) {
          saved = detail;
          wrote = false;
        } else {
          saved = await updatePhase1Submission(BRIDGE_ACTIVITY.RISQUES, sidNum, body);
          wrote = true;
        }
      } else {
        saved = await createPhase1Submission(BRIDGE_ACTIVITY.RISQUES, body);
        wrote = true;
      }

      const resolvedId = saved?.id ?? (hasSid ? sidNum : null);
      if (resolvedId != null && !Number.isNaN(Number(resolvedId))) {
        saveCadrageGuideDraft({ existingRisquesSubmissionId: Number(resolvedId) });
      }

      if (wrote) {
        toast.success(hasSid ? "Matrice des risques mise à jour." : "Matrice des risques enregistrée.");
      } else {
        toast.message("Aucune modification détectée — données déjà enregistrées.");
      }

      navigate(CADRAGE_GUIDE_ROUTES.risquesPdf, { replace: true });
    } catch (e) {
      toast.error(e.message || "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <CadrageGuideShell
      activeStep="risques-verify"
      title="Vérifier la matrice des risques"
      subtitle="Contrôlez les lignes saisies avant l'enregistrement définitif."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.risquesForm)}
      footer={
        <>
          {canWriteForm ? (
            <button
              type="button"
              className="cg-btn secondary"
              disabled={saving}
              onClick={() => navigate(CADRAGE_GUIDE_ROUTES.risquesForm)}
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
        Vérifiez la politique publique liée, puis chaque risque : catégorie, cote d&apos;impact, probabilité et
        description. Utilisez « Retour pour corriger » si une ligne doit être modifiée.
      </p>
      <div className="cg-verify-panel">
        {loading ? (
          <p style={{ margin: 0, color: "#64748b", fontSize: 14 }}>Chargement…</p>
        ) : (
          <RisquesDetailView payload={displayPayload} />
        )}
      </div>
    </CadrageGuideShell>
  );
}
