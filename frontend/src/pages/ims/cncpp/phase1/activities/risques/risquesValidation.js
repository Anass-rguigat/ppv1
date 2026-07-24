import { toast } from "sonner";
import { validatePhase1RisquesPayload } from "../../../../../../ims/phase1Api";

/** Normalise fieldErrors.risques (clés string ou number). */
export function normalizeRisquesCategorieFieldErrors(fieldErrors) {
  const rows = fieldErrors?.risques;
  if (!rows || typeof rows !== "object") return {};
  const out = {};
  for (const [k, msg] of Object.entries(rows)) {
    if (!msg) continue;
    out[k] = msg;
    const n = Number(k);
    if (!Number.isNaN(n)) out[n] = msg;
  }
  return out;
}

export function getRisqueCategorieFieldError(errors, risque, index) {
  if (!errors || !risque) return null;
  return (
    errors[risque.id] ??
    errors[String(risque.id)] ??
    errors[`idx:${index}`] ??
    null
  );
}

export function applyRisquesApiErrorToForm(step3Ref, err) {
  const normalized = normalizeRisquesCategorieFieldErrors(err?.fieldErrors);
  if (Object.keys(normalized).length > 0) {
    step3Ref.current?.setFieldErrors?.(normalized);
    return true;
  }
  return false;
}

/**
 * Valide la matrice via l'API (règle métier côté serveur).
 * @returns {Promise<boolean>}
 */
export async function validateRisquesMatrixOnServer(step3Ref, body) {
  try {
    await validatePhase1RisquesPayload(body);
    step3Ref.current?.clearFieldErrors?.();
    return true;
  } catch (err) {
    applyRisquesApiErrorToForm(step3Ref, err);
    toast.error(err.message || "Validation de la matrice des risques impossible.");
    return false;
  }
}
