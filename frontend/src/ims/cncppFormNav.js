import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import { canCreateCncppSubmission, canEditCncppSubmission, isRole, ROLES } from "./access";

/** Listes de consultation pour validateurs (pas de formulaire de saisie). */
export const CNCPP_ACTIVITY_LIST_PATHS = {
  interdependances: "/ims/cncpp/phase1/interdependances/list",
  "parties-prenantes": "/ims/cncpp/phase1/parties-prenantes/list",
  risques: "/ims/cncpp/phase1/risques/list",
  problematiques: "/ims/cncpp/phase1/problematiques-et-objectifs/list",
  validation: "/ims/cncpp/phase1/validation/list",
  evaluation: "/ims/cncpp/phase2/evaluation-note/list",
  formalisation: "/ims/cncpp/phase2/formalisation-ex-ante/list",
  checklist: "/ims/cncpp/phase3/checklist-adoption/list",
};

export const VCD_CHAMP_APPLICATION_KEYS = [
  "champApplication",
  "champSecteursTerritoiresPopulations",
  "champElementsExclus",
];

export const VCD_GOUVERNANCE_KEYS = [
  "pilotage",
  "coordination",
  "acteursAssocies",
  "budgetPrevisionnel",
];

export function noteFromValidationDetail(detail) {
  if (!detail || typeof detail !== "object") return null;
  const rows = detail?.payload?.notesCadrage;
  if (Array.isArray(rows) && rows[0] && typeof rows[0] === "object") return rows[0];
  const single = detail?.payload?.noteCadrage;
  return single && typeof single === "object" ? single : null;
}

export function isNoteSectionEmpty(note, keys) {
  if (!Array.isArray(keys) || keys.length === 0) return true;
  const src = note && typeof note === "object" ? note : {};
  return keys.every((k) => !String(src[k] ?? "").trim());
}

export function isNoteSectionEmptyOnDetail(detail, keys) {
  return isNoteSectionEmpty(noteFromValidationDetail(detail), keys);
}

/**
 * Droit de saisie / enregistrement sur un formulaire CNCPP (soumission entière).
 * - Validateur : jamais
 * - Créateur : nouveau formulaire OK ; existant seulement si rejeté
 * - Admin : toujours
 */
export function canWriteCncppForm(user, existingDetail = null) {
  if (!canCreateCncppSubmission(user)) return false;
  if (!existingDetail) return true;
  return canEditCncppSubmission(user, existingDetail);
}

/**
 * Droit de saisie sur UNE section de la note de validation-cadrage
 * (champ d'application, gouvernance, …) — indépendant des autres sections.
 * Après enregistrement d'une section : lecture seule jusqu'à rejet.
 * Les autres sections encore vides restent créables tant que le statut est in_review.
 */
export function canWriteCncppNoteSection(user, vcdDetail, sectionKeys) {
  if (!canCreateCncppSubmission(user)) return false;
  if (isRole(user, ROLES.ADMIN)) return true;
  if (!vcdDetail) return true;
  if (vcdDetail.is_archived) return false;
  if (vcdDetail.status === "rejected") return true;
  const st = String(vcdDetail.status || "").toLowerCase();
  if (st !== "in_review" && st !== "draft") return false;
  return isNoteSectionEmptyOnDetail(vcdDetail, sectionKeys);
}

export function useCncppFormNav() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canWrite = canCreateCncppSubmission(user);

  function goFormOrList(formPath, listKey, navOptions) {
    if (canWrite) {
      navigate(formPath, navOptions);
      return;
    }
    const listPath = CNCPP_ACTIVITY_LIST_PATHS[listKey];
    if (listPath) navigate(listPath, navOptions);
    else navigate("/ims/cncpp");
  }

  return { canWrite, goFormOrList, user };
}
