import { toast } from "sonner";
import {
  INTITULE_POLITIQUE_AUTRE,
  normalizePolicyMeta,
  resolveIntitulePolitique,
} from "../../../../phase1/activities/policyMetaConstants";
import { getPolitiquePublique, listPolitiquesPubliques } from "../../../../../../../ims/phase1Api";
import { patchDraftPolitiqueCache } from "../../../../_shared/guide/guidePolitiqueLoader";
import { saveElaborationGuideDraft } from "./elaborationGuideDraft";

export async function validatePolitiqueSelection(politiqueRef) {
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

export async function persistElaborationGuidePolitiqueStep(politiqueRef, navigateVerification) {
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
        /* ignore */
      }
    }
  } else if (isNew) {
    politiqueCache = {
      id: null,
      title: resolveIntitulePolitique(pm),
      policyMeta: normalizePolicyMeta(pm),
    };
  }

  saveElaborationGuideDraft({
    politiquePubliqueId: pid,
    isNewPolicy: isNew,
    ...patchDraftPolitiqueCache(politiqueCache),
    politiqueVerified: false,
  });

  navigateVerification();
}
