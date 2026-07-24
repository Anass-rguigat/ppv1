import React, { useEffect, useState } from "react";
import { ClipboardCheck, PencilLine } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import PolitiquePubliquePolicyDetailView from "../../../../phase1/activities/politiques-publiques/PolitiquePubliquePolicyDetailView";
import { normalizePolicyMeta, resolveIntitulePolitique } from "../../../../phase1/activities/policyMetaConstants";
import { ensurePolitiquePublique, getPolitiqueCadrageContext } from "../../../../../../../ims/phase1Api";
import {
  loadGuidePolitiqueForDisplay,
  patchDraftPolitiqueCache,
  submissionIdFromCadrageContext,
} from "../../../../_shared/guide/guidePolitiqueLoader";
import AdoptionGuideShell from "./AdoptionGuideShell";
import { ADOPTION_GUIDE_ROUTES } from "./adoptionGuideConstants";
import { loadAdoptionGuideDraft, saveAdoptionGuideDraft } from "./adoptionGuideDraft";

export default function AdoptionGuidePolitiqueVerificationPage() {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(() => loadAdoptionGuideDraft());
  const [politiqueRow, setPolitiqueRow] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const d = loadAdoptionGuideDraft();
    if (!d.politiquePubliqueId && !d.isNewPolicy && !d.policyMeta) {
      navigate(ADOPTION_GUIDE_ROUTES.politique, { replace: true });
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

      let existingChecklistAdoptionSubmissionId = null;
      try {
        const ctx = await getPolitiqueCadrageContext(pid);
        existingChecklistAdoptionSubmissionId = submissionIdFromCadrageContext(ctx, "checklistAdoption");
      } catch {
        /* ignore */
      }

      saveAdoptionGuideDraft({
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
        existingChecklistAdoptionSubmissionId,
      });

      navigate(ADOPTION_GUIDE_ROUTES.checklistStep1);
    } catch (e) {
      const isDuplicate =
        e?.code === "politique_intitule_duplicate" ||
        (e?.fieldErrors?.policyMeta && typeof e.fieldErrors.policyMeta === "object");
      if (isDuplicate) {
        toast.error(
          e.message ||
            "Une politique de votre département porte déjà cet intitulé. Modifiez l'intitulé ou contactez un autre département."
        );
        navigate(ADOPTION_GUIDE_ROUTES.politique);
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
    <AdoptionGuideShell
      activeStep="politique-verify"
      title="Vérifier la politique publique"
      subtitle="Contrôlez les informations avant de poursuivre vers la checklist d'adoption."
      backLabel="Retour"
      onBack={() => navigate(ADOPTION_GUIDE_ROUTES.politique)}
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            disabled={saving}
            onClick={() => navigate(ADOPTION_GUIDE_ROUTES.politique)}
          >
            <PencilLine size={16} />
            Retour pour corriger
          </button>
          <button
            type="button"
            className="cg-btn primary"
            disabled={saving || loading}
            onClick={() => void handleVerifier()}
          >
            <ClipboardCheck size={16} />
            {saving ? "Enregistrement…" : "Vérifier et enregistrer"}
          </button>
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
    </AdoptionGuideShell>
  );
}
