import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import PolitiquePubliqueBlock from "../PolitiquePubliqueBlock";
import {
  INTITULE_POLITIQUE_AUTRE,
  normalizePolicyMeta,
  resolveIntitulePolitique,
} from "../policyMetaConstants";
import { getPolitiquePublique, listPolitiquesPubliques } from "../../../../../../ims/phase1Api";
import { patchDraftPolitiqueCache } from "./cadrageGuidePolitiqueLoader";
import CadrageGuideShell from "./CadrageGuideShell";
import { CADRAGE_GUIDE_ROUTES } from "./cadrageGuideConstants";
import { loadCadrageGuideDraft, saveCadrageGuideDraft } from "./cadrageGuideDraft";

async function validatePolitiqueSelection(politiqueRef) {
  const pid = politiqueRef.current?.getPolitiquePubliqueId?.();
  if (pid != null) return true;

  const pm = politiqueRef.current?.getPolicyMeta?.() ?? normalizePolicyMeta({});
  if (pm.intituleSelection !== INTITULE_POLITIQUE_AUTRE) {
    toast.error("Veuillez sélectionner une politique publique existante ou choisir « Autre ».");
    return false;
  }
  const title = resolveIntitulePolitique(pm);
  if (!title) {
    toast.error("Veuillez renseigner l'intitulé de la nouvelle politique publique.");
    return false;
  }
  if (typeof politiqueRef.current?.validateNewPolicyMeta === "function") {
    const ok = await politiqueRef.current.validateNewPolicyMeta();
    if (!ok) return false;
  }
  if (!String(pm.domainId ?? "").trim() && !String(pm.domainePolitique ?? "").trim()) {
    toast.error("Veuillez sélectionner un domaine d'action.");
    return false;
  }
  return true;
}

export default function CadrageGuidePolitiquePage() {
  const navigate = useNavigate();
  const politiqueRef = useRef(null);
  const [initialPolitiqueId, setInitialPolitiqueId] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const draft = loadCadrageGuideDraft();
    if (draft.politiquePubliqueId != null) {
      setInitialPolitiqueId(draft.politiquePubliqueId);
    }
    setReady(true);
  }, []);

  const handleSuivant = async () => {
    if (!(await validatePolitiqueSelection(politiqueRef))) return;

    const pid = politiqueRef.current?.getPolitiquePubliqueId?.();
    const pm = politiqueRef.current?.getPolicyMeta?.() ?? null;
    const isNew = politiqueRef.current?.isCreatingNewPolicy?.() ?? false;

    let politiqueCache = null;
    if (pid != null && !isNew) {
      try {
        const row = await getPolitiquePublique(pid);
        politiqueCache = { id: row.id, title: row.title, policyMeta: row.policyMeta };
      } catch {
        try {
          const data = await listPolitiquesPubliques();
          const items = Array.isArray(data?.items) ? data.items : [];
          const row = items.find((p) => Number(p.id) === Number(pid));
          const catalogTitle = (row?.title || row?.publicId || "").trim();
          if (catalogTitle) {
            politiqueCache = { id: pid, title: catalogTitle, policyMeta: null };
          }
        } catch {
          /* brouillon minimal */
        }
      }
    } else if (isNew) {
      politiqueCache = {
        id: null,
        title: resolveIntitulePolitique(pm),
        policyMeta: normalizePolicyMeta(pm),
      };
    }

    saveCadrageGuideDraft({
      politiquePubliqueId: pid,
      isNewPolicy: isNew,
      ...patchDraftPolitiqueCache(politiqueCache),
      politiqueVerified: false,
    });

    navigate(CADRAGE_GUIDE_ROUTES.politiqueVerification);
  };

  if (!ready) return null;

  return (
    <CadrageGuideShell
      activeStep="politique"
      title="Politique publique"
      subtitle="Sélectionnez une politique existante ou créez-en une nouvelle via « Autre », puis passez à la vérification."
      footer={
        <>
          <button
            type="button"
            className="cg-btn secondary"
            onClick={() => navigate("/ims/cncpp/phase1")}
          >
            <ArrowLeft size={16} />
            Retour à la phase 1
          </button>
          <button type="button" className="cg-btn primary" onClick={() => void handleSuivant()}>
            Suivant
            <ArrowRight size={16} />
          </button>
        </>
      }
    >
      <p className="cg-hint">
        Choisissez une politique dans la liste ou sélectionnez « Autre » pour saisir les informations d&apos;une
        nouvelle politique publique.
      </p>
      <PolitiquePubliqueBlock
        ref={politiqueRef}
        layout="problematiques"
        sectionClassName="prob-form-block"
        idPrefix="cadrage-guide-politique"
        initialPolitiquePubliqueId={initialPolitiqueId}
      />
    </CadrageGuideShell>
  );
}
