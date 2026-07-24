/** Champs « Champ d'application » (extrait de ValidationCadrageStep3). */
export const CHAMP_APPLICATION_KEYS = [
  "champApplication",
  "champSecteursTerritoiresPopulations",
  "champElementsExclus",
];

export function emptyChampApplicationNote() {
  return {
    champApplication: "",
    champSecteursTerritoiresPopulations: "",
    champElementsExclus: "",
  };
}

export function pickChampApplicationNote(note) {
  const base = emptyChampApplicationNote();
  if (!note || typeof note !== "object") return base;
  const out = { ...base };
  for (const k of CHAMP_APPLICATION_KEYS) {
    out[k] = note[k] ?? "";
  }
  return out;
}

export function isChampApplicationNoteEmpty(note) {
  const picked = pickChampApplicationNote(note);
  return CHAMP_APPLICATION_KEYS.every((k) => !String(picked[k] ?? "").trim());
}

/**
 * Corps API validation-cadrage : uniquement les champs champ d'application.
 * En mise à jour, fusionne sur la note existante pour ne pas effacer d'autres sections déjà saisies ailleurs.
 */
export function buildGuideValidationCadrageBody(politiquePubliqueId, champNote, existingMergedNote) {
  const champ = pickChampApplicationNote(champNote);
  return buildGuidePartialValidationCadrageBody(politiquePubliqueId, champ, existingMergedNote);
}

/** Champs « Mise en œuvre et gouvernance » (section 7 de la note). */
export const GOUVERNANCE_KEYS = ["pilotage", "coordination", "acteursAssocies", "budgetPrevisionnel"];

export function emptyGouvernanceNote() {
  return {
    pilotage: "",
    coordination: "",
    acteursAssocies: "",
    budgetPrevisionnel: "",
  };
}

export function pickGouvernanceNote(note) {
  const base = emptyGouvernanceNote();
  if (!note || typeof note !== "object") return base;
  const out = { ...base };
  for (const k of GOUVERNANCE_KEYS) {
    out[k] = note[k] ?? "";
  }
  return out;
}

export function isGouvernanceNoteEmpty(note) {
  const picked = pickGouvernanceNote(note);
  return GOUVERNANCE_KEYS.every((k) => !String(picked[k] ?? "").trim());
}

export function buildGuidePartialValidationCadrageBody(politiquePubliqueId, partialNote, existingMergedNote) {
  const partial = partialNote && typeof partialNote === "object" ? partialNote : {};
  const noteCadrage =
    existingMergedNote && typeof existingMergedNote === "object"
      ? { ...existingMergedNote, ...partial }
      : { ...partial };

  return {
    politiquePubliqueId,
    noteCadrage,
    notesCadrage: [noteCadrage],
  };
}

export function buildGuideGouvernanceBody(politiquePubliqueId, gouvernanceNote, existingMergedNote) {
  return buildGuidePartialValidationCadrageBody(
    politiquePubliqueId,
    pickGouvernanceNote(gouvernanceNote),
    existingMergedNote
  );
}

/** Id numérique de soumission validation-cadrage (brouillon ou NaN). */
export function parseValidationCadrageSubmissionId(raw) {
  if (raw === undefined || raw === null || raw === "") return NaN;
  const n = Number(raw);
  return Number.isNaN(n) ? NaN : n;
}

/** Première note dans un détail / payload validation-cadrage. */
export function extractMergedNoteFromValidationDetail(detail) {
  if (!detail || typeof detail !== "object") return null;
  const rows = detail?.payload?.notesCadrage;
  if (Array.isArray(rows) && rows[0] && typeof rows[0] === "object") return rows[0];
  const single = detail?.payload?.noteCadrage;
  return single && typeof single === "object" ? single : null;
}

/** Première note dans le payload validation-cadrage. */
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
