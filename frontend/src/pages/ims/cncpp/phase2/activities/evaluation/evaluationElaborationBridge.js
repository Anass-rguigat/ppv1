import { EVALUATION_NOTE_CONDITIONAL_CLEAR, emptyEvaluationNoteContenu } from "./evaluationStep4Data";
import { normalizePhase1PolitiqueId } from "../../../phase1/activities/validationProblematiquesBridge";

export const EVALUATION_NOTE_ACTIVITY = "evaluation-note";

export const EVALUATION_NOTE_FORM_PATH = "/ims/cncpp/phase2/evaluation-note";

export const EVALUATION_NOTE_VERIFICATION_PATH = "/ims/cncpp/phase2/evaluation-note/verification";

export const VERIFICATION_MODE_STANDALONE_EVALUATION_NOTE = "standalone-evaluation-note";

export const VERIFICATION_MODE_ELABORATION_GUIDE_EVALUATION = "elaboration-guide-evaluation-note";

const STANDALONE_EVALUATION_NOTE_DRAFT_PREFIX = "ims.phase2.evaluationNoteDraft.";

export function pickEvaluationNoteContenu(raw) {
  const base = emptyEvaluationNoteContenu();
  if (!raw || typeof raw !== "object") return base;
  const out = { ...base };
  for (const key of Object.keys(base)) {
    out[key] = raw[key] ?? "";
  }
  return out;
}

/** Efface les champs « Si oui… » quand la réponse parente n'est pas Oui (affichage + enregistrement). */
export function sanitizeEvaluationNoteContenu(contenu) {
  const picked = pickEvaluationNoteContenu(contenu);
  const out = { ...picked };
  for (const [parent, children] of Object.entries(EVALUATION_NOTE_CONDITIONAL_CLEAR)) {
    if (String(out[parent] ?? "").trim() !== "Oui") {
      for (const key of children) {
        out[key] = "";
      }
    }
  }
  return out;
}

export function stableEvaluationNotePayloadSignature(contenu, politiquePubliqueId) {
  const picked = sanitizeEvaluationNoteContenu(contenu);
  const keys = Object.keys(emptyEvaluationNoteContenu()).sort();
  const sorted = {};
  for (const k of keys) sorted[k] = String(picked[k] ?? "").trim();
  const p = normalizePhase1PolitiqueId(politiquePubliqueId);
  return JSON.stringify({ p, c: sorted });
}

export function isEvaluationNoteContenuEffectivelyEmpty(contenu) {
  const picked = pickEvaluationNoteContenu(contenu);
  return Object.values(picked).every((v) => !String(v ?? "").trim());
}

export const EVALUATION_NOTE_EMPTY_FORM_TOAST =
  "La note est vide : renseignez au moins un champ avant de vérifier l'enregistrement.";

export function buildEvaluationNoteCreateBody(contenu, politiquePubliqueId) {
  const pid = normalizePhase1PolitiqueId(politiquePubliqueId);
  const body = { contenu: sanitizeEvaluationNoteContenu(contenu) };
  if (pid != null) body.politiquePubliqueId = pid;
  return body;
}

export function phase2EvaluationNotePayloadUnchanged(detail, body) {
  if (!detail || !body || typeof body !== "object") return false;
  const pidExisting = normalizePhase1PolitiqueId(
    detail.politique_publique_id ?? detail.politiquePubliqueId
  );
  const pidNext = normalizePhase1PolitiqueId(body.politiquePubliqueId);
  const oldC = sanitizeEvaluationNoteContenu(detail.payload?.contenu);
  const newC = sanitizeEvaluationNoteContenu(body.contenu);
  return (
    stableEvaluationNotePayloadSignature(oldC, pidExisting) ===
    stableEvaluationNotePayloadSignature(newC, pidNext)
  );
}

export function buildVerificationDisplayPayload(validationPayload) {
  const vp = validationPayload && typeof validationPayload === "object" ? validationPayload : {};
  return {
    contenu: sanitizeEvaluationNoteContenu(vp.contenu),
    politiquePubliqueId: normalizePhase1PolitiqueId(vp.politiquePubliqueId),
  };
}

export function standaloneEvaluationNoteDraftStorageKey(politiquePubliqueId) {
  const n = normalizePhase1PolitiqueId(politiquePubliqueId);
  if (n == null) return null;
  return `${STANDALONE_EVALUATION_NOTE_DRAFT_PREFIX}${n}`;
}

export function writeStandaloneEvaluationNoteDraft(politiquePubliqueId, { contenu, existingSubmissionId }) {
  const key = standaloneEvaluationNoteDraftStorageKey(politiquePubliqueId);
  if (!key) return;
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({
        contenu: pickEvaluationNoteContenu(contenu),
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

export function readStandaloneEvaluationNoteDraft(politiquePubliqueId) {
  const key = standaloneEvaluationNoteDraftStorageKey(politiquePubliqueId);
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

export function clearStandaloneEvaluationNoteDraft(politiquePubliqueId) {
  const key = standaloneEvaluationNoteDraftStorageKey(politiquePubliqueId);
  if (!key) return;
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}
