const STORAGE_KEY = "ims.phase1.cadrageGuideDraft";

export function emptyCadrageGuideDraft() {
  return {
    politiquePubliqueId: null,
    policyMeta: null,
    isNewPolicy: false,
    catalogTitle: "",
    existingProblematiquesSubmissionId: null,
    contenu: null,
    politiqueVerified: false,
    objectifsVerified: false,
    champApplication: null,
    existingValidationCadrageSubmissionId: null,
    champVerified: false,
    interdependancesEntries: null,
    existingInterdependancesSubmissionId: null,
    interdependancesVerified: false,
    gouvernanceNote: null,
    gouvernanceVerified: false,
    partiesPrenantesParties: null,
    existingPartiesPrenantesSubmissionId: null,
    partiesPrenantesVerified: false,
    risquesMatrice: null,
    existingRisquesSubmissionId: null,
    risquesVerified: false,
    documentCadrageVerified: false,
  };
}

export function loadCadrageGuideDraft() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyCadrageGuideDraft();
    const parsed = JSON.parse(raw);
    return { ...emptyCadrageGuideDraft(), ...(parsed && typeof parsed === "object" ? parsed : {}) };
  } catch {
    return emptyCadrageGuideDraft();
  }
}

export function saveCadrageGuideDraft(patch) {
  const next = { ...loadCadrageGuideDraft(), ...(patch && typeof patch === "object" ? patch : {}) };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearCadrageGuideDraft() {
  sessionStorage.removeItem(STORAGE_KEY);
}
