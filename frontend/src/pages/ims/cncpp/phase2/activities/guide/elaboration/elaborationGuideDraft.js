const STORAGE_KEY = "ims.phase2.elaborationGuideDraft";

export function emptyElaborationGuideDraft() {
  return {
    politiquePubliqueId: null,
    policyMeta: null,
    isNewPolicy: false,
    catalogTitle: "",
    politiqueVerified: false,
    existingEvaluationNoteSubmissionId: null,
    evaluationVerified: false,
    existingFormalisationSubmissionId: null,
    formalisationVerified: false,
    documentElaborationVerified: false,
  };
}

export function loadElaborationGuideDraft() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyElaborationGuideDraft();
    const parsed = JSON.parse(raw);
    return { ...emptyElaborationGuideDraft(), ...(parsed && typeof parsed === "object" ? parsed : {}) };
  } catch {
    return emptyElaborationGuideDraft();
  }
}

export function saveElaborationGuideDraft(patch) {
  const next = { ...loadElaborationGuideDraft(), ...(patch && typeof patch === "object" ? patch : {}) };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearElaborationGuideDraft() {
  sessionStorage.removeItem(STORAGE_KEY);
}
