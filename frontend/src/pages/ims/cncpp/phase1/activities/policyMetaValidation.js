import { toast } from "sonner";
import { validatePolitiquePolicyMeta } from "../../../../../ims/phase1Api";
import { INTITULE_POLITIQUE_AUTRE, normalizePolicyMeta, resolveIntitulePolitique } from "./policyMetaConstants";

export function normalizePolicyMetaFieldErrors(fieldErrors) {
  const pm = fieldErrors?.policyMeta;
  if (!pm || typeof pm !== "object") return {};
  return { ...pm };
}

export function getPolicyMetaFieldError(errors, field) {
  if (!errors || !field) return null;
  return errors[field] || null;
}

export function applyPolicyMetaApiErrorToForm(setFieldErrors, err) {
  const normalized = normalizePolicyMetaFieldErrors(err?.fieldErrors);
  if (Object.keys(normalized).length > 0) {
    setFieldErrors(normalized);
    return true;
  }
  return false;
}

/**
 * Valide l'intitulé via l'API (unicité au sein du département de l'utilisateur).
 * @returns {Promise<boolean>}
 */
export async function validatePolicyMetaOnServer(policyMeta, { excludePolitiqueId } = {}) {
  const pm = normalizePolicyMeta(policyMeta);
  const body = {
    policyMeta: {
      ...pm,
      intitulePolitique: resolveIntitulePolitique(pm),
    },
    ...(excludePolitiqueId != null ? { excludePolitiqueId } : {}),
  };
  try {
    await validatePolitiquePolicyMeta(body);
    return true;
  } catch (err) {
    return false;
  }
}

export async function validateNewPolicyMetaBeforeSubmit(policyMeta, setFieldErrors) {
  const pm = normalizePolicyMeta(policyMeta);
  if (pm.intituleSelection !== INTITULE_POLITIQUE_AUTRE) {
    setFieldErrors({});
    return true;
  }
  const title = resolveIntitulePolitique(pm);
  if (!title) {
    setFieldErrors({
      intituleAutre: "Veuillez renseigner l'intitulé de la politique publique.",
    });
    return false;
  }
  try {
    await validatePolitiquePolicyMeta({
      policyMeta: { ...pm, intitulePolitique: title },
    });
    setFieldErrors({});
    return true;
  } catch (err) {
    if (applyPolicyMetaApiErrorToForm(setFieldErrors, err)) {
      toast.error(err.message || "Intitulé déjà utilisé dans votre département.");
      return false;
    }
    toast.error(err.message || "Validation impossible");
    return false;
  }
}
