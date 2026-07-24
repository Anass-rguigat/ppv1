const STORAGE_KEY = "ims.phase3.adoptionGuideDraft";

export function emptyAdoptionGuideDraft() {
  return {
    politiquePubliqueId: null,
    policyMeta: null,
    isNewPolicy: false,
    catalogTitle: "",
    politiqueVerified: false,
    existingChecklistAdoptionSubmissionId: null,
    checklistVerified: false,
    checklistPdfVerified: false,
  };
}

export function loadAdoptionGuideDraft() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyAdoptionGuideDraft();
    const parsed = JSON.parse(raw);
    return { ...emptyAdoptionGuideDraft(), ...(parsed && typeof parsed === "object" ? parsed : {}) };
  } catch {
    return emptyAdoptionGuideDraft();
  }
}

export function saveAdoptionGuideDraft(patch) {
  const next = { ...loadAdoptionGuideDraft(), ...(patch && typeof patch === "object" ? patch : {}) };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearAdoptionGuideDraft() {
  sessionStorage.removeItem(STORAGE_KEY);
}
