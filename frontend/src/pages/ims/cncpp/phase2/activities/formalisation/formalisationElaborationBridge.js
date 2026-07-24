import {
  FORMALISATION_EX_ANTE_QUESTIONS,
  emptyFormalisationContenu,
} from "./formalisationStep4Data";
import { normalizePhase1PolitiqueId } from "../../../phase1/activities/validationProblematiquesBridge";

export const FORMALISATION_EX_ANTE_ACTIVITY = "formalisation-ex-ante";

export const FORMALISATION_EX_ANTE_FORM_PATH = "/ims/cncpp/phase2/formalisation-ex-ante";

export const FORMALISATION_EX_ANTE_VERIFICATION_PATH =
  "/ims/cncpp/phase2/formalisation-ex-ante/verification";

export const VERIFICATION_MODE_STANDALONE_FORMALISATION = "standalone-formalisation-ex-ante";

export const VERIFICATION_MODE_ELABORATION_GUIDE_FORMALISATION = "elaboration-guide-formalisation-ex-ante";

const DRAFT_PREFIX = "ims.phase2.formalisationExAnteDraft.";

export function pickFormalisationContenu(raw) {
  const base = emptyFormalisationContenu();
  if (!raw || typeof raw !== "object") return base;
  const out = { ...base };
  for (const key of Object.keys(base)) {
    out[key] = raw[key] ?? "";
  }
  return out;
}

export function sanitizeFormalisationContenu(contenu) {
  return pickFormalisationContenu(contenu);
}

export function stableFormalisationPayloadSignature(contenu, politiquePubliqueId) {
  const picked = sanitizeFormalisationContenu(contenu);
  const keys = Object.keys(emptyFormalisationContenu()).sort();
  const sorted = {};
  for (const k of keys) sorted[k] = String(picked[k] ?? "").trim();
  const p = normalizePhase1PolitiqueId(politiquePubliqueId);
  return JSON.stringify({ p, c: sorted });
}

export function isFormalisationContenuEffectivelyEmpty(contenu) {
  const picked = pickFormalisationContenu(contenu);
  return Object.values(picked).every((v) => !String(v ?? "").trim());
}

export function isFormalisationContenuComplete(contenu) {
  const picked = pickFormalisationContenu(contenu);
  return FORMALISATION_EX_ANTE_QUESTIONS.every((q) => {
    const v = String(picked[`${q.id}OuiNon`] ?? "").trim();
    return v === "Oui" || v === "Non";
  });
}

/** Index wizard (1–6) de la première question sans Oui/Non, ou dernière question si tout est rempli. */
export function firstIncompleteWizardStep(contenu) {
  const picked = pickFormalisationContenu(contenu);
  for (let i = 0; i < FORMALISATION_EX_ANTE_QUESTIONS.length; i++) {
    const q = FORMALISATION_EX_ANTE_QUESTIONS[i];
    const v = String(picked[`${q.id}OuiNon`] ?? "").trim();
    if (v !== "Oui" && v !== "Non") {
      return i + 1;
    }
  }
  return FORMALISATION_EX_ANTE_QUESTIONS.length;
}

/** 0 = politique ; 1–6 = questions guidées une par une. */
export function resolveFormalisationWizardStep(contenu, preferredStep) {
  const maxQ = FORMALISATION_EX_ANTE_QUESTIONS.length;
  if (!isFormalisationContenuComplete(contenu)) {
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

function contenuAnswerCount(contenu) {
  const picked = pickFormalisationContenu(contenu);
  let n = 0;
  for (const q of FORMALISATION_EX_ANTE_QUESTIONS) {
    const v = String(picked[`${q.id}OuiNon`] ?? "").trim();
    if (v === "Oui" || v === "Non") n += 1;
  }
  return n;
}

/** Fusionne navigation React Router et brouillon session (source la plus complète). */
export function resolveFormalisationValidationPayload(statePayload) {
  const vp = statePayload && typeof statePayload === "object" ? statePayload : {};
  const pid = normalizePhase1PolitiqueId(vp.politiquePubliqueId);
  let contenu = sanitizeFormalisationContenu(vp.contenu);
  let existingSubmissionId = vp.existingSubmissionId ?? null;

  if (pid != null) {
    const draft = readFormalisationDraft(pid);
    if (draft?.existingSubmissionId != null) {
      existingSubmissionId = draft.existingSubmissionId;
    }
    if (draft?.contenu) {
      const draftC = sanitizeFormalisationContenu(draft.contenu);
      const stateN = contenuAnswerCount(contenu);
      const draftN = contenuAnswerCount(draftC);
      if (draftN > stateN || (draftN === stateN && isFormalisationContenuComplete(draftC))) {
        contenu = draftC;
      }
    }
  }

  return {
    contenu,
    politiquePubliqueId: pid,
    existingSubmissionId,
  };
}

export function formalisationSubmissionNeedsPersist(detail, body) {
  if (!detail || !body) return true;
  const newC = sanitizeFormalisationContenu(body.contenu);
  const oldC = sanitizeFormalisationContenu(detail.payload?.contenu);
  if (isFormalisationContenuComplete(newC) && !isFormalisationContenuComplete(oldC)) {
    return true;
  }
  return !phase2FormalisationPayloadUnchanged(detail, body);
}

export const FORMALISATION_EMPTY_FORM_TOAST =
  "Le formulaire est vide : renseignez au moins une réponse avant de vérifier.";

export const FORMALISATION_INCOMPLETE_TOAST =
  "Répondez Oui ou Non à chaque question avant de continuer.";

export const FORMALISATION_POLITIQUE_REQUIRED_TOAST =
  "Sélectionnez et enregistrez une politique publique avant de continuer.";

export function buildFormalisationCreateBody(contenu, politiquePubliqueId) {
  const pid = normalizePhase1PolitiqueId(politiquePubliqueId);
  const body = { contenu: sanitizeFormalisationContenu(contenu) };
  if (pid != null) body.politiquePubliqueId = pid;
  return body;
}

export function phase2FormalisationPayloadUnchanged(detail, body) {
  if (!detail || !body || typeof body !== "object") return false;
  const pidExisting = normalizePhase1PolitiqueId(
    detail.politique_publique_id ?? detail.politiquePubliqueId
  );
  const pidNext = normalizePhase1PolitiqueId(body.politiquePubliqueId);
  const oldC = sanitizeFormalisationContenu(detail.payload?.contenu);
  const newC = sanitizeFormalisationContenu(body.contenu);
  return (
    stableFormalisationPayloadSignature(oldC, pidExisting) ===
    stableFormalisationPayloadSignature(newC, pidNext)
  );
}

export function buildVerificationDisplayPayload(validationPayload) {
  const vp = validationPayload && typeof validationPayload === "object" ? validationPayload : {};
  return {
    contenu: sanitizeFormalisationContenu(vp.contenu),
    politiquePubliqueId: normalizePhase1PolitiqueId(vp.politiquePubliqueId),
  };
}

/** Snapshot API politique pour affichage (vérification / détail). */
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

export function formalisationDraftStorageKey(politiquePubliqueId) {
  const n = normalizePhase1PolitiqueId(politiquePubliqueId);
  if (n == null) return null;
  return `${DRAFT_PREFIX}${n}`;
}

export function writeFormalisationDraft(politiquePubliqueId, { contenu, existingSubmissionId, wizardStep }) {
  const key = formalisationDraftStorageKey(politiquePubliqueId);
  if (!key) return;
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({
        contenu: pickFormalisationContenu(contenu),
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

export function readFormalisationDraft(politiquePubliqueId) {
  const key = formalisationDraftStorageKey(politiquePubliqueId);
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

export function clearFormalisationDraft(politiquePubliqueId) {
  const key = formalisationDraftStorageKey(politiquePubliqueId);
  if (!key) return;
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function contenuFromQuestionState(reponses) {
  const out = emptyFormalisationContenu();
  if (!reponses || typeof reponses !== "object") return out;
  for (const q of FORMALISATION_EX_ANTE_QUESTIONS) {
    const row = reponses[q.id];
    if (row && typeof row === "object") {
      out[`${q.id}OuiNon`] = String(row.ouiNon ?? "").trim();
      out[`${q.id}Commentaires`] = String(row.commentaires ?? "").trim();
    }
  }
  return out;
}

export function reponsesFromContenu(contenu) {
  const picked = pickFormalisationContenu(contenu);
  const out = {};
  for (const q of FORMALISATION_EX_ANTE_QUESTIONS) {
    out[q.id] = {
      ouiNon: picked[`${q.id}OuiNon`] ?? "",
      commentaires: picked[`${q.id}Commentaires`] ?? "",
    };
  }
  return out;
}
