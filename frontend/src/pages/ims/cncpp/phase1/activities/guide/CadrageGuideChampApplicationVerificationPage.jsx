import React, { useEffect, useState } from "react";
import { ArrowRight, ClipboardCheck, PencilLine } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canWriteCncppNoteSection, VCD_CHAMP_APPLICATION_KEYS } from "../../../../../../ims/cncppFormNav";
import {
  createPhase1Submission,
  getPhase1Submission,
  updatePhase1Submission,
} from "../../../../../../ims/phase1Api";
import { BRIDGE_ACTIVITY, phase1SubmissionPayloadUnchanged } from "../validationProblematiquesBridge";
import CadrageGuideChampApplicationSummary from "./CadrageGuideChampApplicationSummary";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadGuidePolitiqueForDisplay } from "./cadrageGuidePolitiqueLoader";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";
import {
  buildGuideValidationCadrageBody,
  isChampApplicationNoteEmpty,
  pickChampApplicationNote,
} from "./cadrageGuideValidationHelpers";

export default function CadrageGuideChampApplicationVerificationPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [draft, setDraft] = useState(() => loadCadrageGuideDraft());
  const [politiqueRow, setPolitiqueRow] = useState(null);
  const [existingDetail, setExistingDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const canWriteForm = canWriteCncppNoteSection(user, existingDetail, VCD_CHAMP_APPLICATION_KEYS);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.objectifsVerified || d.politiquePubliqueId == null || !d.champApplication) {
      navigate(CADRAGE_GUIDE_ROUTES.champApplication, { replace: true });
      return;
    }
    setDraft(d);

    let cancelled = false;
    setLoading(true);

    const sidRaw = d.existingValidationCadrageSubmissionId;
    const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
    const detailPromise =
      !Number.isNaN(sidNum)
        ? getPhase1Submission(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, sidNum)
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

  const champNote = pickChampApplicationNote(draft.champApplication);

  const handleSuivantReadOnly = () => {
    saveCadrageGuideDraft({ champVerified: true });
    navigate(CADRAGE_GUIDE_ROUTES.interdepStep1);
  };

  const handleVerifier = async () => {
    if (isChampApplicationNoteEmpty(champNote)) {
      toast.error(
        "Le champ d'application est vide : renseignez au moins une des trois questions avant d'enregistrer."
      );
      return;
    }

    setSaving(true);
    try {
      const pid = draft.politiquePubliqueId;
      const sidRaw = draft.existingValidationCadrageSubmissionId;
      const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
      const hasSid = !Number.isNaN(sidNum);

      let existingMergedNote = null;
      if (hasSid) {
        const detail = await getPhase1Submission(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, sidNum);
        const rows = detail?.payload?.notesCadrage;
        existingMergedNote =
          Array.isArray(rows) && rows[0] && typeof rows[0] === "object" ? rows[0] : detail?.payload?.noteCadrage ?? null;
      }

      const apiBody = buildGuideValidationCadrageBody(pid, champNote, existingMergedNote);
      const createBody = {
        politiquePubliqueId: pid,
        noteCadrage: apiBody.noteCadrage,
        notesCadrage: apiBody.notesCadrage,
      };

      let wrote = false;
      let savedId = hasSid ? sidNum : null;
      if (hasSid) {
        const detail = await getPhase1Submission(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, sidNum);
        if (phase1SubmissionPayloadUnchanged(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, detail, createBody)) {
          wrote = false;
        } else {
          const updated = await updatePhase1Submission(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, sidNum, createBody);
          savedId = updated?.id ?? sidNum;
          wrote = true;
        }
      } else {
        const created = await createPhase1Submission(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, createBody);
        savedId = created?.id ?? null;
        wrote = true;
      }

      saveCadrageGuideDraft({
        champVerified: true,
        ...(savedId != null && !Number.isNaN(Number(savedId))
          ? { existingValidationCadrageSubmissionId: Number(savedId) }
          : {}),
      });

      if (wrote) {
        toast.success(
          hasSid ? "Champ d'application mis à jour dans la validation du cadrage." : "Validation du cadrage enregistrée (champ d'application)."
        );
      } else {
        toast.message("Aucune modification détectée — données déjà enregistrées.");
      }

      navigate(CADRAGE_GUIDE_ROUTES.interdepStep1);
    } catch (e) {
      toast.error(e.message || "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <CadrageGuideShell
      activeStep="champ-verify"
      title="Vérifier le champ d'application"
      subtitle="Contrôlez votre saisie avant l'enregistrement dans la validation du cadrage."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.champApplication)}
      footer={
        <>
          {canWriteForm ? (
            <button
              type="button"
              className="cg-btn secondary"
              disabled={saving}
              onClick={() => navigate(CADRAGE_GUIDE_ROUTES.champApplication)}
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
        Seuls les champs du <strong>champ d&apos;application</strong> seront enregistrés dans la validation du cadrage.
        Les problématiques et objectifs ont déjà été enregistrés à l&apos;étape précédente.
      </p>
      <div className="cg-verify-panel">
        {loading ? (
          <p style={{ margin: 0, color: "#64748b", fontSize: 14 }}>Chargement…</p>
        ) : (
          <CadrageGuideChampApplicationSummary champNote={champNote} politiqueRow={politiqueRow} />
        )}
      </div>
    </CadrageGuideShell>
  );
}
