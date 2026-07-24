import { emptyProblematiquesContenu } from "./policyMetaConstants";

export const BRIDGE_STORAGE_KEY = "ims.phase1.validationProblematiquesBridge";

export const BRIDGE_ACTIVITY = {
  PROBLEMATIQUES: "problematiques",
  INTERDEPENDANCES: "interdependances",
  PARTIES_PRENANTES: "parties-prenantes",
  RISQUES: "risques",
  VALIDATION_CADRAGE: "validation-cadrage",
};

export const PROBLEMATIQUES_SECTIONS = [
  {
    id: "sec-1",
    probAnchor: "prob-sec-enonce",
    title: "Énoncé de l'enjeu",
    fields: ["enonceProbleme", "enonceJustification", "enonceCauses"],
  },
  {
    id: "sec-2",
    probAnchor: "prob-sec-interventions",
    title: "Interventions passées",
    fields: ["interventionsDeja", "interventionsLesquelles", "interventionsInsuffisances"],
  },
  {
    id: "sec-3",
    probAnchor: "prob-sec-consequences",
    title: "Conséquences de l'inaction",
    fields: ["consequencesImpacts", "consequencesImportanceAgir", "consequencesUrgence"],
  },
  {
    id: "sec-4",
    probAnchor: "prob-sec-objectifs",
    title: "Objectifs principaux",
    fields: ["objectifPrincipalPolitique", "objectifsSpecifiques", "resultatsAttendus"],
  },
];

export function pickProblematiquesContenu(note) {
  const base = emptyProblematiquesContenu();
  if (!note || typeof note !== "object") return base;
  const out = { ...base };
  for (const key of Object.keys(base)) {
    out[key] = note[key] ?? "";
  }
  return out;
}

/** Identifiant politique pour comparaisons / signatures (null si absent ou invalide). */
export function normalizePhase1PolitiqueId(raw) {
  if (raw === undefined || raw === null || raw === "") return null;
  const n = Number(raw);
  return Number.isNaN(n) ? null : n;
}

/**
 * Signature stable du contenu problématiques + politique (évite PATCH no-op côté client).
 * Les valeurs texte sont normalisées par trim pour ignorer espaces de fin sans effet métier.
 */
export function stableProblematiquesPayloadSignature(contenu, politiquePubliqueId) {
  const picked = pickProblematiquesContenu(contenu && typeof contenu === "object" ? contenu : {});
  const keys = Object.keys(emptyProblematiquesContenu()).sort();
  const sorted = {};
  for (const k of keys) sorted[k] = String(picked[k] ?? "").trim();
  const p = normalizePhase1PolitiqueId(politiquePubliqueId);
  return JSON.stringify({ p, c: sorted });
}

const PHASE1_SIG_SKIP_KEYS = new Set(["id"]);

/**
 * Normalise une valeur pour comparaison (trim texte, clés d’objet triées, ignore `id`).
 */
function normalizePhase1ValueForSignature(v) {
  if (v === null || v === undefined) return "";
  if (typeof v === "boolean" || typeof v === "number") return v;
  if (typeof v === "string") return v.trim();
  if (Array.isArray(v)) return v.map((x) => normalizePhase1ValueForSignature(x));
  if (typeof v === "object") {
    const out = {};
    for (const k of Object.keys(v).sort()) {
      if (PHASE1_SIG_SKIP_KEYS.has(k)) continue;
      out[k] = normalizePhase1ValueForSignature(v[k]);
    }
    return out;
  }
  return String(v);
}

/** Une ligne « vide » alignée sur les Step3 (une ligne par défaut si le serveur n’a rien). */
export function phase1MatrixDefaultRows(activityType) {
  if (activityType === "interdependances") {
    return [
      {
        label: "",
        department: "",
        linkType: "",
        description: "",
      },
    ];
  }
  if (activityType === "parties-prenantes") {
    return [{ nom: "", categorie: "", contributions: "", criticite: "", implication: "" }];
  }
  if (activityType === "risques") {
    return [{ categorie: "", coteImpact: "", descriptionPolitique: "", probabilite: "" }];
  }
  return [];
}

/**
 * Signature stable interdépendances / parties prenantes / risques + politique (évite PATCH no-op).
 * Si la liste serveur est vide, on compare à l’état initial du formulaire (une ligne vide).
 */
export function stablePhase1MatrixPayloadSignature(activityType, payload, politiquePubliqueId) {
  const p = normalizePhase1PolitiqueId(politiquePubliqueId);
  const listKey =
    activityType === "interdependances"
      ? "entries"
      : activityType === "parties-prenantes"
        ? "parties"
        : activityType === "risques"
          ? "risques"
          : null;
  if (!listKey) return JSON.stringify({ a: activityType, p, u: true });
  const raw =
    payload && typeof payload === "object" && Array.isArray(payload[listKey]) ? payload[listKey] : [];
  const rows = raw.length > 0 ? raw : phase1MatrixDefaultRows(activityType);
  const normalized = rows.map((row) =>
    normalizePhase1ValueForSignature(row && typeof row === "object" ? row : {})
  );
  return JSON.stringify({ a: activityType, p, [listKey]: normalized });
}

export function phase1MatrixListKey(activity) {
  if (activity === BRIDGE_ACTIVITY.INTERDEPENDANCES) return "entries";
  if (activity === BRIDGE_ACTIVITY.PARTIES_PRENANTES) return "parties";
  if (activity === BRIDGE_ACTIVITY.RISQUES) return "risques";
  return null;
}

function stableSortedRecordForPhase1(note) {
  if (!note || typeof note !== "object") return {};
  const keys = Object.keys(note).sort();
  const out = {};
  for (const k of keys) out[k] = note[k];
  return out;
}

/** Signature stable pour comparer deux corps « validation-cadrage » (note fusionnée). */
export function phase1ValidationCadragePayloadSignature(noteCadrage, politiquePubliqueId) {
  const p = normalizePhase1PolitiqueId(politiquePubliqueId);
  return JSON.stringify({ p, n: stableSortedRecordForPhase1(noteCadrage) });
}

/** True si le corps PATCH est identique à la soumission déjà en base (aucune écriture nécessaire). */
export function phase1SubmissionPayloadUnchanged(activity, detail, body) {
  if (!detail || !body || typeof body !== "object") return false;
  const pidExisting = normalizePhase1PolitiqueId(
    detail.politique_publique_id ?? detail.politiquePubliqueId
  );
  const pidNext = normalizePhase1PolitiqueId(body.politiquePubliqueId);
  if (activity === BRIDGE_ACTIVITY.PROBLEMATIQUES) {
    const oldC = pickProblematiquesContenu(detail.payload?.contenu);
    const newC = pickProblematiquesContenu(body.contenu);
    return (
      stableProblematiquesPayloadSignature(oldC, pidExisting) ===
      stableProblematiquesPayloadSignature(newC, pidNext)
    );
  }
  if (activity === BRIDGE_ACTIVITY.VALIDATION_CADRAGE) {
    const oldNote = detail.payload?.noteCadrage ?? detail.payload?.notesCadrage?.[0] ?? {};
    const newNote = body.noteCadrage ?? body.notesCadrage?.[0] ?? {};
    return (
      phase1ValidationCadragePayloadSignature(oldNote, pidExisting) ===
      phase1ValidationCadragePayloadSignature(newNote, pidNext)
    );
  }
  const key = phase1MatrixListKey(activity);
  if (!key) return false;
  const baseline = {
    [key]: Array.isArray(detail.payload?.[key]) ? detail.payload[key] : [],
  };
  const next = { [key]: Array.isArray(body[key]) ? body[key] : [] };
  return (
    stablePhase1MatrixPayloadSignature(activity, baseline, pidExisting) ===
    stablePhase1MatrixPayloadSignature(activity, next, pidNext)
  );
}

export function mergeProblematiquesIntoNote(note, contenu) {
  return { ...(note && typeof note === "object" ? note : {}), ...pickProblematiquesContenu({ ...note, ...contenu }) };
}

function fieldFilled(value, key) {
  const s = String(value ?? "").trim();
  if (!s) return false;
  if (key === "interventionsLesquelles") {
    return true;
  }
  return true;
}

export function getProblematiquesSectionStatus(note, sectionId) {
  const section = PROBLEMATIQUES_SECTIONS.find((s) => s.id === sectionId);
  if (!section || !note) return "empty";

  const values = section.fields.map((f) => note[f]);
  const filled = section.fields.filter((f) => fieldFilled(note[f], f));

  if (sectionId === "sec-2") {
    const deja = String(note.interventionsDeja ?? "").trim();
    if (!deja) return filled.length ? "partial" : "empty";
    if (deja === "Oui") {
      const required = ["interventionsDeja", "interventionsLesquelles", "interventionsInsuffisances"];
      const reqFilled = required.every((f) => fieldFilled(note[f], f));
      return reqFilled ? "complete" : "partial";
    }
    return fieldFilled(note.interventionsInsuffisances, "interventionsInsuffisances") ? "complete" : "partial";
  }

  if (filled.length === 0) return "empty";
  if (filled.length === section.fields.length) return "complete";
  return "partial";
}

/** Statut global des sections 1 à 4 (bloc unique dans la validation cadrage). */
export function getProblematiquesBundleStatus(note) {
  const statuses = PROBLEMATIQUES_SECTIONS.map((s) => getProblematiquesSectionStatus(note, s.id));
  if (statuses.every((s) => s === "complete")) return "complete";
  if (statuses.every((s) => s === "empty")) return "empty";
  return "partial";
}

export function withPolitiquePubliqueId(payload, bridge) {
  const raw = bridge?.politiquePubliqueId ?? bridge?.validationPayload?.politiquePubliqueId;
  if (raw === undefined || raw === null || raw === "") return payload;
  const n = Number(raw);
  if (Number.isNaN(n)) return payload;
  return { ...payload, politiquePubliqueId: n };
}

export function saveValidationBridge(draft) {
  try {
    sessionStorage.setItem(BRIDGE_STORAGE_KEY, JSON.stringify(draft));
  } catch {
    /* quota / private mode */
  }
}

export function loadValidationBridge() {
  try {
    const raw = sessionStorage.getItem(BRIDGE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function clearValidationBridge() {
  try {
    sessionStorage.removeItem(BRIDGE_STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

const STANDALONE_PROBLEMATIQUES_DRAFT_PREFIX = "ims.phase1.probStandaloneDraft.";

/** Mode `location.state.verificationMode` — recap standalone avant PATCH/POST. */
export const VERIFICATION_MODE_STANDALONE_PROBLEMATIQUES = "standalone-problematiques";

/** Matrices Phase 1 hors flux bridge (interdépendances, parties prenantes, risques). */
export const VERIFICATION_MODE_STANDALONE_MATRIX = "standalone-phase1-matrix";

/** Note de cadrage créée depuis /validation sans passer par les sous-formulaires bridge. */
export const VERIFICATION_MODE_STANDALONE_VALIDATION_CADRAGE = "standalone-validation-cadrage";

const STANDALONE_MATRIX_DRAFT_PREFIX = "ims.phase1.matrixStandaloneDraft.";

export function standaloneProblematiquesDraftStorageKey(politiquePubliqueId) {
  const n = normalizePhase1PolitiqueId(politiquePubliqueId);
  if (n == null) return null;
  return `${STANDALONE_PROBLEMATIQUES_DRAFT_PREFIX}${n}`;
}

/** Brouillon saisi (retour formulaire → réhydratation par politique). */
export function writeStandaloneProblematiquesDraft(politiquePubliqueId, { contenu, existingSubmissionId }) {
  const key = standaloneProblematiquesDraftStorageKey(politiquePubliqueId);
  if (!key) return;
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({
        contenu: pickProblematiquesContenu(contenu),
        existingSubmissionId:
          existingSubmissionId != null && existingSubmissionId !== "" && !Number.isNaN(Number(existingSubmissionId))
            ? Number(existingSubmissionId)
            : null,
      })
    );
  } catch {
    /* quota / private mode */
  }
}

export function readStandaloneProblematiquesDraft(politiquePubliqueId) {
  const key = standaloneProblematiquesDraftStorageKey(politiquePubliqueId);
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

export function clearStandaloneProblematiquesDraft(politiquePubliqueId) {
  const key = standaloneProblematiquesDraftStorageKey(politiquePubliqueId);
  if (!key) return;
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

export function standaloneMatrixDraftStorageKey(activityApiKey, politiquePubliqueId) {
  const n = normalizePhase1PolitiqueId(politiquePubliqueId);
  if (n == null || !activityApiKey) return null;
  return `${STANDALONE_MATRIX_DRAFT_PREFIX}${activityApiKey}.${n}`;
}

/** Brouillon matrice (retour récap → formulaire). */
export function writeStandaloneMatrixDraft(activityApiKey, politiquePubliqueId, { listPayload, existingSubmissionId }) {
  const key = standaloneMatrixDraftStorageKey(activityApiKey, politiquePubliqueId);
  if (!key || !listPayload || typeof listPayload !== "object") return;
  try {
    sessionStorage.setItem(
      key,
      JSON.stringify({
        listPayload,
        existingSubmissionId:
          existingSubmissionId != null && existingSubmissionId !== "" && !Number.isNaN(Number(existingSubmissionId))
            ? Number(existingSubmissionId)
            : null,
      })
    );
  } catch {
    /* quota / private mode */
  }
}

export function readStandaloneMatrixDraft(activityApiKey, politiquePubliqueId) {
  const key = standaloneMatrixDraftStorageKey(activityApiKey, politiquePubliqueId);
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

export function clearStandaloneMatrixDraft(activityApiKey, politiquePubliqueId) {
  const key = standaloneMatrixDraftStorageKey(activityApiKey, politiquePubliqueId);
  if (!key) return;
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

const STANDALONE_VC_DRAFT_PREFIX = "ims.phase1.vcStandaloneDraft.";

export function standaloneValidationCadrageDraftStorageKey(politiquePubliqueId) {
  const n = normalizePhase1PolitiqueId(politiquePubliqueId);
  if (n == null) return null;
  return `${STANDALONE_VC_DRAFT_PREFIX}${n}`;
}

export function writeStandaloneValidationCadrageDraft(politiquePubliqueId, { validationPayload }) {
  const key = standaloneValidationCadrageDraftStorageKey(politiquePubliqueId);
  if (!key || !validationPayload || typeof validationPayload !== "object") return;
  try {
    sessionStorage.setItem(key, JSON.stringify({ validationPayload }));
  } catch {
    /* quota / private mode */
  }
}

export function readStandaloneValidationCadrageDraft(politiquePubliqueId) {
  const key = standaloneValidationCadrageDraftStorageKey(politiquePubliqueId);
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

export function clearStandaloneValidationCadrageDraft(politiquePubliqueId) {
  const key = standaloneValidationCadrageDraftStorageKey(politiquePubliqueId);
  if (!key) return;
  try {
    sessionStorage.removeItem(key);
  } catch {
    /* ignore */
  }
}

function emptyInterdependancesEntry(id = 1) {
  return {
    id,
    label: "",
    department: "",
    linkType: "",
    description: "",
  };
}

function emptyPartiePrenante(id = 1) {
  return {
    id,
    nom: "",
    categorie: "",
    contributions: "",
    criticite: "",
    implication: "",
  };
}

function emptyRisqueRow(id = 1) {
  return {
    id,
    categorie: "",
    coteImpact: "",
    descriptionPolitique: "",
    probabilite: "",
  };
}

const MATRIX_ACTIVITY_LIST_KEYS = {
  interdependances: "entries",
  "parties-prenantes": "parties",
  risques: "risques",
};

/** Payload matrice vide (une ligne vide sera créée dans les Step3). */
export function emptyMatrixPayloadForActivity(activityApiKey) {
  const listKey = MATRIX_ACTIVITY_LIST_KEYS[activityApiKey];
  if (!listKey) return null;
  return { [listKey]: [] };
}

/**
 * Données matrice pour une politique : brouillon session (si présent) sinon soumission serveur, sinon vide.
 */
export function resolveStandaloneMatrixFromPolitiqueContext(activityApiKey, data) {
  const listKey = MATRIX_ACTIVITY_LIST_KEYS[activityApiKey];
  if (!listKey) {
    return { matrice: null, existingSubmissionId: null };
  }
  const ctxPid = data?.politique?.id;
  const draft =
    ctxPid != null && ctxPid !== "" && !Number.isNaN(Number(ctxPid))
      ? readStandaloneMatrixDraft(activityApiKey, Number(ctxPid))
      : null;
  const sidFromCtx = submissionIdFromCadrageContext(data, activityApiKey);
  const existingSubmissionId =
    draft?.existingSubmissionId != null && !Number.isNaN(Number(draft.existingSubmissionId))
      ? Number(draft.existingSubmissionId)
      : sidFromCtx;
  const serverRows = data?.submissions?.[activityApiKey]?.payload?.[listKey];
  if (draft?.listPayload?.[listKey] && Array.isArray(draft.listPayload[listKey])) {
    return { matrice: draft.listPayload, existingSubmissionId };
  }
  if (Array.isArray(serverRows) && serverRows.length > 0) {
    return { matrice: { [listKey]: serverRows }, existingSubmissionId };
  }
  return {
    matrice: emptyMatrixPayloadForActivity(activityApiKey),
    existingSubmissionId,
  };
}

function interdepEntryLabel(e) {
  return String(e?.label ?? e?.nomPolitiqueExistante ?? "").trim();
}
function interdepEntryDepartment(e) {
  return String(e?.department ?? e?.departementMinisteriel ?? "").trim();
}
function interdepEntryLinkType(e) {
  return String(e?.linkType ?? e?.natureLien ?? "").trim();
}
function interdepEntryDescription(e) {
  return String(e?.description ?? e?.descriptionInterdependance ?? e?.descriptionLien ?? "").trim();
}

export function getInterdependancesMatriceStatus(matrice) {
  const entries = matrice?.entries;
  if (!Array.isArray(entries) || entries.length === 0) return "empty";
  const withContent = entries.filter(
    (e) =>
      interdepEntryLabel(e) ||
      interdepEntryDepartment(e) ||
      interdepEntryLinkType(e) ||
      interdepEntryDescription(e)
  );
  if (withContent.length === 0) return "empty";
  const complete = withContent.every(
    (e) => interdepEntryLabel(e) && interdepEntryDepartment(e) && interdepEntryLinkType(e)
  );
  return complete ? "complete" : "partial";
}

export function getPartiesPrenantesMatriceStatus(matrice) {
  const parties = matrice?.parties;
  if (!Array.isArray(parties) || parties.length === 0) return "empty";
  const withNom = parties.filter((p) => String(p?.nom ?? "").trim());
  if (withNom.length === 0) return "empty";
  const complete = withNom.every((p) => String(p.nom ?? "").trim() && String(p.categorie ?? "").trim());
  return complete ? "complete" : "partial";
}

export function getRisquesMatriceStatus(matrice) {
  const risques = matrice?.risques;
  if (!Array.isArray(risques) || risques.length === 0) return "empty";
  const withContent = risques.filter(
    (r) =>
      String(r?.categorie ?? "").trim() ||
      String(r?.descriptionPolitique ?? "").trim() ||
      String(r?.coteImpact ?? "").trim() ||
      String(r?.probabilite ?? "").trim()
  );
  if (withContent.length === 0) return "empty";
  const complete = withContent.every(
    (r) =>
      String(r.categorie ?? "").trim() &&
      String(r.coteImpact ?? "").trim() &&
      String(r.probabilite ?? "").trim() &&
      String(r.descriptionPolitique ?? "").trim()
  );
  return complete ? "complete" : "partial";
}

/** Champs texte propres à la note de cadrage (hors blocs problématiques intégrés). */
const VALIDATION_NOTE_FIELD_KEYS = [
  "champApplication",
  "champSecteursTerritoiresPopulations",
  "champElementsExclus",
  "pilotage",
  "coordination",
  "acteursAssocies",
  "budgetPrevisionnel",
];

export function isValidationNoteFieldsEmpty(note) {
  if (!note || typeof note !== "object") return true;
  return VALIDATION_NOTE_FIELD_KEYS.every((k) => !String(note[k] ?? "").trim());
}

/** Note fusionnée (problématiques + champs étape 3) entièrement vide — ne pas enregistrer. */
export function isValidationCadrageMergedNoteEmpty(mergedNote) {
  if (!mergedNote || typeof mergedNote !== "object") return true;
  const probEmpty = getProblematiquesBundleStatus(pickProblematiquesContenu(mergedNote)) === "empty";
  return probEmpty && isValidationNoteFieldsEmpty(mergedNote);
}

export function isProblematiquesContenuEffectivelyEmpty(contenu) {
  return getProblematiquesBundleStatus(pickProblematiquesContenu(contenu)) === "empty";
}

/**
 * Matrice Phase 1 sans aucune saisie utile (une ligne vide ne compte pas).
 * @param {"interdependances"|"parties-prenantes"|"risques"} activityApiKey
 */
export function isPhase1MatrixPayloadEffectivelyEmpty(activityApiKey, payload) {
  const p = payload && typeof payload === "object" ? payload : {};
  if (activityApiKey === "interdependances") {
    return getInterdependancesMatriceStatus({ entries: p.entries }) === "empty";
  }
  if (activityApiKey === "parties-prenantes") {
    return getPartiesPrenantesMatriceStatus({ parties: p.parties }) === "empty";
  }
  if (activityApiKey === "risques") {
    return getRisquesMatriceStatus({ risques: p.risques }) === "empty";
  }
  return true;
}

/**
 * Payload validation du cadrage (récap / bridge) sans aucune saisie utile :
 * note fusionnée vide et les trois matrices Phase 1 vides.
 */
export function isValidationCadrageVpEffectivelyEmpty(validationPayload) {
  const vp = validationPayload && typeof validationPayload === "object" ? validationPayload : {};
  const merged = vp.noteCadrage ?? (Array.isArray(vp.notesCadrage) ? vp.notesCadrage[0] : null) ?? {};
  if (!isValidationCadrageMergedNoteEmpty(merged && typeof merged === "object" ? merged : {})) {
    return false;
  }
  if (
    !isPhase1MatrixPayloadEffectivelyEmpty("interdependances", {
      entries: vp.interdependancesMatrice?.entries,
    })
  ) {
    return false;
  }
  if (
    !isPhase1MatrixPayloadEffectivelyEmpty("parties-prenantes", {
      parties: vp.partiesPrenantesMatrice?.parties,
    })
  ) {
    return false;
  }
  if (
    !isPhase1MatrixPayloadEffectivelyEmpty("risques", {
      risques: vp.risquesMatrice?.risques,
    })
  ) {
    return false;
  }
  return true;
}

/** Corps attendu après buildPhase1CreateBodyFromBridge — vide = refus d'enregistrement. */
export function isPhase1BridgeCreateBodyEmpty(activity, body, validationPayload) {
  if (!body || typeof body !== "object") return true;
  switch (activity) {
    case BRIDGE_ACTIVITY.PROBLEMATIQUES:
      return isProblematiquesContenuEffectivelyEmpty(body.contenu);
    case BRIDGE_ACTIVITY.INTERDEPENDANCES:
      return isPhase1MatrixPayloadEffectivelyEmpty("interdependances", body);
    case BRIDGE_ACTIVITY.PARTIES_PRENANTES:
      return isPhase1MatrixPayloadEffectivelyEmpty("parties-prenantes", body);
    case BRIDGE_ACTIVITY.RISQUES:
      return isPhase1MatrixPayloadEffectivelyEmpty("risques", body);
    case BRIDGE_ACTIVITY.VALIDATION_CADRAGE:
      if (validationPayload && typeof validationPayload === "object") {
        return isValidationCadrageVpEffectivelyEmpty(validationPayload);
      }
      return isValidationCadrageMergedNoteEmpty(body.noteCadrage ?? body.notesCadrage?.[0]);
    default:
      return true;
  }
}

/** Messages toast erreur si l'utilisateur tente d'enregistrer une saisie entièrement vide. */
export const PHASE1_EMPTY_FORM_TOAST = {
  problematiques:
    "La fiche est vide : renseignez au moins un champ dans les blocs problématiques et objectifs avant d'enregistrer.",
  interdependances:
    "La matrice des interdépendances est vide : ajoutez au moins une ligne avec les informations demandées.",
  "parties-prenantes":
    "La matrice des parties prenantes est vide : ajoutez au moins une partie avec un nom renseigné.",
  risques: "La matrice des risques est vide : ajoutez au moins un risque avec les champs principaux renseignés.",
  validationCadrage:
    "La validation du cadrage est vide : renseignez au moins une information dans les problématiques, le champ d'application, la mise en œuvre et gouvernance, ou dans une des matrices (interdépendances, parties prenantes, risques).",
  [BRIDGE_ACTIVITY.VALIDATION_CADRAGE]:
    "La validation du cadrage est vide : renseignez au moins une information dans les problématiques, le champ d'application, la mise en œuvre et gouvernance, ou dans une des matrices (interdépendances, parties prenantes, risques).",
};

export function buildInterdependancesMatriceFromValidation(validationPayload) {
  const existing = validationPayload?.interdependancesMatrice;
  if (existing && Array.isArray(existing.entries) && existing.entries.length > 0) {
    return {
      entries: existing.entries.map((row, i) => ({
        ...emptyInterdependancesEntry(row.id ?? Date.now() + i),
        ...row,
        id: row.id ?? Date.now() + i,
      })),
    };
  }
  return {
    entries: [emptyInterdependancesEntry(1)],
  };
}

export function buildPartiesPrenantesMatriceFromValidation(validationPayload) {
  const existing = validationPayload?.partiesPrenantesMatrice;
  if (existing && Array.isArray(existing.parties) && existing.parties.length > 0) {
    return {
      parties: existing.parties.map((row, i) => ({
        ...emptyPartiePrenante(row.id ?? Date.now() + i),
        ...row,
        id: row.id ?? Date.now() + i,
      })),
    };
  }
  return {
    parties: [emptyPartiePrenante(1)],
  };
}

export function buildRisquesMatriceFromValidation(validationPayload) {
  const existing = validationPayload?.risquesMatrice;
  if (existing && Array.isArray(existing.risques) && existing.risques.length > 0) {
    return {
      risques: existing.risques.map((row, i) => ({
        ...emptyRisqueRow(row.id ?? Date.now() + i),
        ...row,
        id: row.id ?? Date.now() + i,
      })),
    };
  }
  return {
    risques: [emptyRisqueRow(1)],
  };
}

/** Route dédiée (doit rester sous `validation/` mais avant la route dynamique `:id` dans App.jsx). */
export const BRIDGE_VERIFICATION_ROUTE = "/ims/cncpp/phase1/validation/verification-saisie";

export const BRIDGE_ACTIVITY_FORM_PATH = {
  [BRIDGE_ACTIVITY.PROBLEMATIQUES]: "/ims/cncpp/phase1/problematiques",
  [BRIDGE_ACTIVITY.INTERDEPENDANCES]: "/ims/cncpp/phase1/interdependances",
  [BRIDGE_ACTIVITY.PARTIES_PRENANTES]: "/ims/cncpp/phase1/parties-prenantes",
  [BRIDGE_ACTIVITY.RISQUES]: "/ims/cncpp/phase1/risques",
  [BRIDGE_ACTIVITY.VALIDATION_CADRAGE]: "/ims/cncpp/phase1/validation",
};

export const BRIDGE_ACTIVITY_LABEL = {
  [BRIDGE_ACTIVITY.PROBLEMATIQUES]: "Problématiques et objectifs",
  [BRIDGE_ACTIVITY.INTERDEPENDANCES]: "Interdépendances",
  [BRIDGE_ACTIVITY.PARTIES_PRENANTES]: "Parties prenantes",
  [BRIDGE_ACTIVITY.RISQUES]: "Risques",
  [BRIDGE_ACTIVITY.VALIDATION_CADRAGE]: "Validation du cadrage",
};

/** Id des dernières soumissions Phase 1 pour une politique (réponse GET …/cadrage-context → submissions). */
export function phase1SubmissionIdsFromCadrageApi(submissions) {
  if (!submissions || typeof submissions !== "object") return {};
  const out = {};
  const push = (key, raw) => {
    if (raw === undefined || raw === null || raw === "") return;
    const n = Number(raw);
    if (!Number.isNaN(n)) out[key] = n;
  };
  push("problematiques", submissions.problematiques?.id);
  push("interdependances", submissions.interdependances?.id);
  push("parties-prenantes", submissions["parties-prenantes"]?.id);
  push("risques", submissions.risques?.id);
  const validationCadrageSub =
    submissions["validation-cadrage"] ?? submissions.validation_cadrage ?? null;
  push("validation-cadrage", validationCadrageSub?.id);
  return out;
}

const VCD_DISPLAY_OWN_KEYS = [
  "champApplication",
  "champSecteursTerritoiresPopulations",
  "champElementsExclus",
  "pilotage",
  "coordination",
  "acteursAssocies",
  "budgetPrevisionnel",
];

/**
 * Payload d’affichage fiche détail VCD : note VCD + problématiques / matrices
 * de la même politique (via cadrage-context), sans les persister dans VCD.
 */
export function enrichValidationCadrageDetailPayload(detail, ctx) {
  const raw =
    detail?.payload && typeof detail.payload === "object" ? { ...detail.payload } : {};
  delete raw.policyMeta;
  const pol = ctx?.politique ?? detail?.politique;
  const fromPol =
    pol?.policyMeta && typeof pol.policyMeta === "object" ? pol.policyMeta : {};
  const base = {
    ...raw,
    policyMeta: fromPol,
    politique: pol ?? undefined,
  };

  const vp = ctx?.validationPayload && typeof ctx.validationPayload === "object" ? ctx.validationPayload : null;
  if (!vp) return base;

  const vcdNote =
    (Array.isArray(base.notesCadrage) && base.notesCadrage[0] && typeof base.notesCadrage[0] === "object"
      ? base.notesCadrage[0]
      : null) ||
    (base.noteCadrage && typeof base.noteCadrage === "object" ? base.noteCadrage : {}) ||
    {};
  const ctxNote =
    (Array.isArray(vp.notesCadrage) && vp.notesCadrage[0] && typeof vp.notesCadrage[0] === "object"
      ? vp.notesCadrage[0]
      : null) ||
    (vp.noteCadrage && typeof vp.noteCadrage === "object" ? vp.noteCadrage : {}) ||
    {};

  const mergedNote = { ...ctxNote };
  for (const k of VCD_DISPLAY_OWN_KEYS) {
    const fromVcd = vcdNote[k];
    if (String(fromVcd ?? "").trim()) mergedNote[k] = fromVcd;
  }

  return {
    ...base,
    noteCadrage: mergedNote,
    notesCadrage: [mergedNote],
    interdependancesMatrice: vp.interdependancesMatrice ?? base.interdependancesMatrice ?? null,
    partiesPrenantesMatrice: vp.partiesPrenantesMatrice ?? base.partiesPrenantesMatrice ?? null,
    risquesMatrice: vp.risquesMatrice ?? base.risquesMatrice ?? null,
    politique: pol ?? base.politique,
  };
}

/**
 * Id de la dernière soumission Phase 1 pour une activité (réponse GET …/cadrage-context).
 * @param {object} data — réponse `getPolitiqueCadrageContext`
 * @param {"problematiques"|"interdependances"|"parties-prenantes"|"risques"|"validation-cadrage"} activityApiKey
 */
export function submissionIdFromCadrageContext(data, activityApiKey) {
  const sub =
    activityApiKey === "parties-prenantes"
      ? data?.submissions?.["parties-prenantes"]
      : activityApiKey === "validation-cadrage"
        ? data?.submissions?.["validation-cadrage"] ?? data?.submissions?.validation_cadrage
        : data?.submissions?.[activityApiKey];
  const raw = sub?.id;
  if (raw === undefined || raw === null || raw === "") return null;
  const n = Number(raw);
  return Number.isNaN(n) ? null : n;
}

/**
 * Charge utile pour les vues récap (DetailView) à partir du validationPayload du bridge.
 */
export function buildVerificationDisplayPayload(activity, validationPayload) {
  if (!validationPayload || typeof validationPayload !== "object") return {};
  const note =
    validationPayload.noteCadrage ??
    (Array.isArray(validationPayload.notesCadrage) ? validationPayload.notesCadrage[0] : null) ??
    {};

  switch (activity) {
    case BRIDGE_ACTIVITY.PROBLEMATIQUES:
      return {
        contenu: {
          ...emptyProblematiquesContenu(),
          ...pickProblematiquesContenu(note),
        },
        politiquePubliqueId: validationPayload.politiquePubliqueId,
      };
    case BRIDGE_ACTIVITY.INTERDEPENDANCES:
      return {
        entries: validationPayload.interdependancesMatrice?.entries ?? [],
        politiquePubliqueId: validationPayload.politiquePubliqueId,
      };
    case BRIDGE_ACTIVITY.PARTIES_PRENANTES:
      return {
        parties: validationPayload.partiesPrenantesMatrice?.parties ?? [],
        politiquePubliqueId: validationPayload.politiquePubliqueId,
      };
    case BRIDGE_ACTIVITY.RISQUES:
      return {
        risques: validationPayload.risquesMatrice?.risques ?? [],
        politiquePubliqueId: validationPayload.politiquePubliqueId,
      };
    case BRIDGE_ACTIVITY.VALIDATION_CADRAGE: {
      const merged =
        validationPayload.noteCadrage ??
        (Array.isArray(validationPayload.notesCadrage) ? validationPayload.notesCadrage[0] : null) ??
        {};
      return {
        noteCadrage: merged,
        notesCadrage:
          Array.isArray(validationPayload.notesCadrage) && validationPayload.notesCadrage.length > 0
            ? validationPayload.notesCadrage
            : merged && typeof merged === "object"
              ? [merged]
              : [],
        policyMeta:
          validationPayload.policyMeta && typeof validationPayload.policyMeta === "object"
            ? validationPayload.policyMeta
            : undefined,
        politiquePubliqueId: validationPayload.politiquePubliqueId,
        interdependancesMatrice: validationPayload.interdependancesMatrice,
        partiesPrenantesMatrice: validationPayload.partiesPrenantesMatrice,
        risquesMatrice: validationPayload.risquesMatrice,
      };
    }
    default:
      return {};
  }
}

/**
 * Corps POST /api/phase1/:activity après clic « Vérifier » (sans policyMeta — FK uniquement).
 * @throws {Error} si pas de politiquePubliqueId
 */
export function buildPhase1CreateBodyFromBridge(activity, validationPayload) {
  const vp = validationPayload || {};
  const rawPid = vp.politiquePubliqueId;
  if (rawPid === undefined || rawPid === null || rawPid === "") {
    throw new Error("Politique publique requise avant la vérification.");
  }
  const pid = Number(rawPid);
  if (Number.isNaN(pid)) {
    throw new Error("Politique publique invalide.");
  }

  switch (activity) {
    case BRIDGE_ACTIVITY.PROBLEMATIQUES: {
      const note = vp.noteCadrage ?? vp.notesCadrage?.[0] ?? {};
      const contenu = {
        ...emptyProblematiquesContenu(),
        ...pickProblematiquesContenu(note),
      };
      return { contenu, politiquePubliqueId: pid };
    }
    case BRIDGE_ACTIVITY.INTERDEPENDANCES:
      return {
        entries: vp.interdependancesMatrice?.entries ?? [],
        politiquePubliqueId: pid,
      };
    case BRIDGE_ACTIVITY.PARTIES_PRENANTES:
      return {
        parties: vp.partiesPrenantesMatrice?.parties ?? [],
        politiquePubliqueId: pid,
      };
    case BRIDGE_ACTIVITY.RISQUES:
      return {
        risques: vp.risquesMatrice?.risques ?? [],
        politiquePubliqueId: pid,
      };
    case BRIDGE_ACTIVITY.VALIDATION_CADRAGE: {
      const merged = vp.noteCadrage ?? vp.notesCadrage?.[0] ?? {};
      // Uniquement champ d'application + gouvernance (pas les problématiques)
      const vcdKeys = [
        "champApplication",
        "champSecteursTerritoiresPopulations",
        "champElementsExclus",
        "pilotage",
        "coordination",
        "acteursAssocies",
        "budgetPrevisionnel",
      ];
      const noteOnly = {};
      for (const k of vcdKeys) {
        if (merged && typeof merged === "object" && merged[k] != null) noteOnly[k] = merged[k];
        else noteOnly[k] = "";
      }
      return {
        noteCadrage: noteOnly,
        notesCadrage: [noteOnly],
        politiquePubliqueId: pid,
      };
    }
    default:
      throw new Error("Activité inconnue.");
  }
}
