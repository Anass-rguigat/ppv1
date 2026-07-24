import {
  CHECKLIST_ADOPTION_ALL_QUESTIONS,
  CHECKLIST_REPONSE_OPTIONS,
  emptyChecklistAdoptionContenu,
} from "./checklistStep4Data";
import { normalizePhase1PolitiqueId } from "../../../phase1/activities/validationProblematiquesBridge";

export const CHECKLIST_ADOPTION_ACTIVITY = "checklist-adoption";

export const CHECKLIST_ADOPTION_FORM_PATH = "/ims/cncpp/phase3/checklist-adoption";

export const CHECKLIST_ADOPTION_VERIFICATION_PATH =
  "/ims/cncpp/phase3/checklist-adoption/verification";

export const VERIFICATION_MODE_STANDALONE_CHECKLIST = "standalone-checklist-adoption";

export const VERIFICATION_MODE_ADOPTION_GUIDE_CHECKLIST = "adoption-guide-checklist-adoption";

const DRAFT_PREFIX = "ims.phase3.checklistAdoptionDraft.";

export function pickChecklistAdoptionContenu(raw) {
  const base = emptyChecklistAdoptionContenu();
  if (!raw || typeof raw !== "object") return base;
  const out = { ...base };
  for (const key of Object.keys(base)) {
    out[key] = raw[key] ?? "";
  }
  return out;
}

export function sanitizeChecklistAdoptionContenu(contenu) {
  return pickChecklistAdoptionContenu(contenu);
}

export function isValidChecklistReponse(value) {
  const v = String(value ?? "").trim();
  return CHECKLIST_REPONSE_OPTIONS.includes(v);
}

export function stableChecklistAdoptionPayloadSignature(contenu, politiquePubliqueId) {
  const picked = sanitizeChecklistAdoptionContenu(contenu);
  const keys = Object.keys(emptyChecklistAdoptionContenu()).sort();
  const sorted = {};
  for (const k of keys) sorted[k] = String(picked[k] ?? "").trim();
  const p = normalizePhase1PolitiqueId(politiquePubliqueId);
  return JSON.stringify({ p, c: sorted });
}

export function isChecklistAdoptionContenuEffectivelyEmpty(contenu) {
  const picked = pickChecklistAdoptionContenu(contenu);
  return Object.values(picked).every((v) => !String(v ?? "").trim());
}

export function isChecklistAdoptionContenuComplete(contenu) {
  const picked = pickChecklistAdoptionContenu(contenu);
  return CHECKLIST_ADOPTION_ALL_QUESTIONS.every((q) =>
    isValidChecklistReponse(picked[`${q.id}Reponse`])
  );
}

export function firstIncompleteWizardStep(contenu) {
  const picked = pickChecklistAdoptionContenu(contenu);
  for (let i = 0; i < CHECKLIST_ADOPTION_ALL_QUESTIONS.length; i++) {
    const q = CHECKLIST_ADOPTION_ALL_QUESTIONS[i];
    if (!isValidChecklistReponse(picked[`${q.id}Reponse`])) {
      return i + 1;
    }
  }
  return CHECKLIST_ADOPTION_ALL_QUESTIONS.length;
}

export function resolveChecklistAdoptionWizardStep(contenu, preferredStep) {
  const maxQ = CHECKLIST_ADOPTION_ALL_QUESTIONS.length;
  if (!isChecklistAdoptionContenuComplete(contenu)) {
    return firstIncompleteWizardStep(contenu);
  }
  if (typeof preferredStep === "number" && preferredStep >= 1 && preferredStep <= maxQ) {
    return preferredStep;
  }
  if (typeof preferredStep === "number" && preferredStep === 0) {
    return 0;
  }
  return 1;
}

export function contenuAnswerCount(contenu) {
  const picked = pickChecklistAdoptionContenu(contenu);
  let n = 0;
  for (const q of CHECKLIST_ADOPTION_ALL_QUESTIONS) {
    if (isValidChecklistReponse(picked[`${q.id}Reponse`])) n += 1;
  }
  return n;
}

/** Choisit le contenu le plus complet entre brouillon session et API (cadrage). */
export function pickBestChecklistContenu(draftContenu, apiContenu) {
  const draftC = draftContenu ? sanitizeChecklistAdoptionContenu(draftContenu) : null;
  const apiC = apiContenu ? sanitizeChecklistAdoptionContenu(apiContenu) : null;
  const draftEmpty = !draftC || isChecklistAdoptionContenuEffectivelyEmpty(draftC);
  const apiEmpty = !apiC || isChecklistAdoptionContenuEffectivelyEmpty(apiC);
  if (draftEmpty && apiEmpty) return null;
  if (draftEmpty) return apiC;
  if (apiEmpty) return draftC;
  const draftN = contenuAnswerCount(draftC);
  const apiN = contenuAnswerCount(apiC);
  if (draftN > apiN) return draftC;
  if (apiN > draftN) return apiC;
  if (isChecklistAdoptionContenuComplete(draftC)) return draftC;
  return apiC;
}

export function resolveChecklistAdoptionValidationPayload(statePayload) {
  const vp = statePayload && typeof statePayload === "object" ? statePayload : {};
  const pid = normalizePhase1PolitiqueId(vp.politiquePubliqueId);
  let contenu = sanitizeChecklistAdoptionContenu(vp.contenu);
  let existingSubmissionId = vp.existingSubmissionId ?? null;

  if (pid != null) {
    const draft = readChecklistAdoptionDraft(pid);
    if (draft?.existingSubmissionId != null) {
      existingSubmissionId = draft.existingSubmissionId;
    }
    const best = pickBestChecklistContenu(draft?.contenu, contenu);
    if (best) contenu = best;
  }

  return {
    contenu,
    politiquePubliqueId: pid,
    existingSubmissionId,
  };
}

export function checklistAdoptionSubmissionNeedsPersist(detail, body) {
  if (!detail || !body) return true;
  const newC = sanitizeChecklistAdoptionContenu(body.contenu);
  const oldC = sanitizeChecklistAdoptionContenu(detail.payload?.contenu);
  if (isChecklistAdoptionContenuComplete(newC) && !isChecklistAdoptionContenuComplete(oldC)) {
    return true;
  }
  return !phase3ChecklistAdoptionPayloadUnchanged(detail, body);
}

export const CHECKLIST_EMPTY_FORM_TOAST =
  "Le formulaire est vide : renseignez au moins une réponse avant de vérifier.";

export const CHECKLIST_INCOMPLETE_TOAST =
  "Répondez Oui, Non ou Partiellement à chaque question avant de continuer.";

export const CHECKLIST_POLITIQUE_REQUIRED_TOAST =
  "Sélectionnez et enregistrez une politique publique avant de continuer.";

export function buildChecklistAdoptionCreateBody(contenu, politiquePubliqueId) {
  const pid = normalizePhase1PolitiqueId(politiquePubliqueId);
  const body = { contenu: sanitizeChecklistAdoptionContenu(contenu) };
  if (pid != null) body.politiquePubliqueId = pid;
  return body;
}

export function phase3ChecklistAdoptionPayloadUnchanged(detail, body) {
  if (!detail || !body || typeof body !== "object") return false;
  const pidExisting = normalizePhase1PolitiqueId(
    detail.politique_publique_id ?? detail.politiquePubliqueId
  );
  const pidNext = normalizePhase1PolitiqueId(body.politiquePubliqueId);
  const oldC = sanitizeChecklistAdoptionContenu(detail.payload?.contenu);
  const newC = sanitizeChecklistAdoptionContenu(body.contenu);
  return (
    stableChecklistAdoptionPayloadSignature(oldC, pidExisting) ===
    stableChecklistAdoptionPayloadSignature(newC, pidNext)
  );
}

export function buildVerificationDisplayPayload(validationPayload) {
  const vp = validationPayload && typeof validationPayload === "object" ? validationPayload : {};
  return {
    contenu: sanitizeChecklistAdoptionContenu(vp.contenu),
    politiquePubliqueId: normalizePhase1PolitiqueId(vp.politiquePubliqueId),
  };
}

export function politiqueSnapshotFromApiRow(row) {
  if (!row || typeof row !== "object") return null;
  const id = normalizePhase1PolitiqueId(row.id);
  if (id == null) return null;
  return {
    id,
    title: String(row.title ?? "").trim() || undefined,
    policyMeta: row.policyMeta && typeof row.policyMeta === "object" ? row.policyMeta : {},
  };
}

export function checklistAdoptionDraftStorageKey(politiquePubliqueId) {
  const n = normalizePhase1PolitiqueId(politiquePubliqueId);
  if (n == null) return null;
  return `${DRAFT_PREFIX}${n}`;
}

export function writeChecklistAdoptionDraft(politiquePubliqueId, { contenu, existingSubmissionId, wizardStep }) {
  const key = checklistAdoptionDraftStorageKey(politiquePubliqueId);
  if (!key) return;
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({
        contenu: pickChecklistAdoptionContenu(contenu),
        wizardStep: typeof wizardStep === "number" ? wizardStep : 0,
        existingSubmissionId:
          existingSubmissionId != null &&
          existingSubmissionId !== "" &&
          !Number.isNaN(Number(existingSubmissionId))
            ? Number(existingSubmissionId)
            : null,
      })
    );
  } catch {
    /* ignore */
  }
}

export function readChecklistAdoptionDraft(politiquePubliqueId) {
  const key = checklistAdoptionDraftStorageKey(politiquePubliqueId);
  if (!key) return null;
  try {
    const raw = sessionStorage.getItem(key);
    if (!raw) return null;
    const o = JSON.parse(raw);
    return o && typeof o === "object" ? o : null;
  } catch {
    return null;
  }
}

export function clearChecklistAdoptionDraft(politiquePubliqueId) {
  const key = checklistAdoptionDraftStorageKey(politiquePubliqueId);
  if (!key) return;
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function contenuFromQuestionState(reponses) {
  const out = emptyChecklistAdoptionContenu();
  if (!reponses || typeof reponses !== "object") return out;
  for (const q of CHECKLIST_ADOPTION_ALL_QUESTIONS) {
    const row = reponses[q.id];
    if (row && typeof row === "object") {
      out[`${q.id}Reponse`] = String(row.reponse ?? "").trim();
      out[`${q.id}Commentaires`] = String(row.commentaires ?? "").trim();
    }
  }
  return out;
}

export function reponsesFromContenu(contenu) {
  const picked = pickChecklistAdoptionContenu(contenu);
  const out = {};
  for (const q of CHECKLIST_ADOPTION_ALL_QUESTIONS) {
    out[q.id] = {
      reponse: picked[`${q.id}Reponse`] ?? "",
      commentaires: picked[`${q.id}Commentaires`] ?? "",
    };
  }
  return out;
}
