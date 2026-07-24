import React, { useEffect, useState } from "react";
import { ArrowRight, ClipboardCheck, PencilLine } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canWriteCncppForm } from "../../../../../../ims/cncppFormNav";
import PolitiquePubliquePolicyDetailView from "../politiques-publiques/PolitiquePubliquePolicyDetailView";
import { normalizePolicyMeta, resolveIntitulePolitique } from "../policyMetaConstants";
import {
  ensurePolitiquePublique,
  getPolitiqueCadrageContext,
} from "../../../../../../ims/phase1Api";
import { loadGuidePolitiqueForDisplay, patchDraftPolitiqueCache } from "./cadrageGuidePolitiqueLoader";
import { submissionIdFromCadrageContext } from "../validationProblematiquesBridge";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";

export default function CadrageGuidePolitiqueVerificationPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [draft, setDraft] = useState(() => loadCadrageGuideDraft());
  const [politiqueRow, setPolitiqueRow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const canWriteForm = canWriteCncppForm(user, null);

  useEffect(() => {
    const d = loadCadrageGuideDraft();
    if (!d.politiquePubliqueId && !d.isNewPolicy && !d.policyMeta) {
      navigate(CADRAGE_GUIDE_ROUTES.politique, { replace: true });
      return;
    }
    setDraft(d);

    if (d.politiquePubliqueId != null && !d.isNewPolicy) {
      let cancelled = false;
      setLoading(true);
      loadGuidePolitiqueForDisplay(d)
        .then(({ politique }) => {
          if (!cancelled) setPolitiqueRow(politique);
        })
        .catch(() => {
          if (!cancelled) toast.error("Impossible de charger la politique sélectionnée.");
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }

    setPolitiqueRow(null);
    setLoading(false);
  }, [navigate]);

  const handleSuivantReadOnly = () => {
    const d = loadCadrageGuideDraft();
    saveCadrageGuideDraft({
      politiqueVerified: true,
      existingProblematiquesSubmissionId: d.existingProblematiquesSubmissionId ?? null,
    });
    navigate(CADRAGE_GUIDE_ROUTES.objectifs);
  };

  const handleVerifier = async () => {
    setSaving(true);
    try {
      let pid = draft.politiquePubliqueId;

      if (draft.isNewPolicy && pid == null) {
        const pm = normalizePolicyMeta(draft.policyMeta);
        const row = await ensurePolitiquePublique({
          policyMeta: {
            ...pm,
            intitulePolitique: resolveIntitulePolitique(pm),
          },
          domainId: pm.domainId ? Number(pm.domainId) : undefined,
        });
        pid = row.id;
        setPolitiqueRow(row);
        toast.success("Politique publique enregistrée.");
      } else if (pid != null) {
        toast.success("Politique publique confirmée.");
      } else {
        toast.error("Aucune politique à enregistrer.");
        return;
      }

      let existingProblematiquesSubmissionId = null;
      try {
        const ctx = await getPolitiqueCadrageContext(pid);
        existingProblematiquesSubmissionId = submissionIdFromCadrageContext(ctx, "problematiques");
      } catch {
        /* ignore */
      }

      saveCadrageGuideDraft({
        politiquePubliqueId: pid,
        isNewPolicy: false,
        ...patchDraftPolitiqueCache(
          politiqueRow ?? {
            id: pid,
            title: draft.catalogTitle,
            policyMeta: draft.policyMeta,
          }
        ),
        politiqueVerified: true,
        existingProblematiquesSubmissionId,
      });

      navigate(CADRAGE_GUIDE_ROUTES.objectifs);
    } catch (e) {
      const isDuplicate =
        e?.code === "politique_intitule_duplicate" ||
        (e?.fieldErrors?.policyMeta && typeof e.fieldErrors.policyMeta === "object");
      if (isDuplicate) {
        toast.error(
          e.message ||
            "Une politique de votre département porte déjà cet intitulé. Modifiez l'intitulé ou contactez un autre département."
        );
        navigate(CADRAGE_GUIDE_ROUTES.politique);
        return;
      }
      toast.error(e.message || "Enregistrement de la politique impossible.");
    } finally {
      setSaving(false);
    }
  };

  const displayPm =
    politiqueRow?.policyMeta != null
      ? normalizePolicyMeta(politiqueRow.policyMeta)
      : normalizePolicyMeta(draft.policyMeta);
  const displayTitle =
    String(politiqueRow?.title ?? "").trim() ||
    draft.catalogTitle ||
    resolveIntitulePolitique(displayPm) ||
    "Politique publique";

  return (
    <CadrageGuideShell
      activeStep="politique-verify"
      title="Vérifier la politique publique"
      subtitle="Contrôlez les informations avant de les enregistrer et de passer aux objectifs."
      backLabel="Retour"
      onBack={() => navigate(CADRAGE_GUIDE_ROUTES.politique)}
      footer={
        <>
          {canWriteForm ? (
            <button
              type="button"
              className="cg-btn secondary"
              disabled={saving}
              onClick={() => navigate(CADRAGE_GUIDE_ROUTES.politique)}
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
        {draft.isNewPolicy
          ? "Vous créez une nouvelle politique publique. Vérifiez les champs ci-dessous puis cliquez sur « Vérifier et enregistrer »."
          : "Politique existante sélectionnée. Cliquez sur « Vérifier et enregistrer » pour confirmer et poursuivre."}
      </p>
      <div className="cg-verify-panel">
        {loading ? (
          <p style={{ margin: 0, color: "#64748b", fontSize: 14 }}>Chargement…</p>
        ) : (
          <PolitiquePubliquePolicyDetailView policyMeta={displayPm} title={displayTitle} />
        )}
      </div>
    </CadrageGuideShell>
  );
}
