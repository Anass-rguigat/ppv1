import { apiFetch } from "./api";

/**
 * @param {"interdependances"|"parties-prenantes"|"risques"|"validation-cadrage"|"problematiques"} activityType
 * @param {boolean} archived
 */
export function listPhase1Submissions(activityType, archived = false) {
  const q = archived ? "?archived=1" : "?archived=0";
  return apiFetch(`/phase1/${activityType}${q}`);
}

export function getPhase1Submission(activityType, submissionId) {
  return apiFetch(`/phase1/${activityType}/${encodeURIComponent(submissionId)}`);
}

export function createPhase1Submission(activityType, body) {
  return apiFetch(`/phase1/${activityType}`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/** Valide une matrice risques (unicité des catégories) sans enregistrer. */
export function validatePhase1RisquesPayload(body) {
  return apiFetch("/phase1/risques/validate", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updatePhase1Submission(activityType, submissionId, body) {
  return apiFetch(`/phase1/${activityType}/${encodeURIComponent(submissionId)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function decisionPhase1Submission(activityType, submissionId, status, rejectionReason) {
  const body = { status };
  if (status === "rejected" && rejectionReason) {
    body.rejection_reason = rejectionReason;
  }
  return apiFetch(`/phase1/${activityType}/${encodeURIComponent(submissionId)}/decision`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function publishPhase1Submission(activityType, submissionId, publish = true) {
  return apiFetch(`/phase1/${activityType}/${encodeURIComponent(submissionId)}/publish`, {
    method: "POST",
    body: JSON.stringify({ publish }),
  });
}

export function softDeletePhase1Submission(activityType, submissionId) {
  return apiFetch(`/phase1/${activityType}/${encodeURIComponent(submissionId)}`, {
    method: "DELETE",
  });
}

export function restorePhase1Submission(activityType, submissionId) {
  return apiFetch(`/phase1/${activityType}/${encodeURIComponent(submissionId)}/restore`, {
    method: "POST",
  });
}

/** Politiques publiques (cadrage Phase 1) */
export function listPolitiquesPubliques(archived = false) {
  const q = archived ? "?archived=1" : "?archived=0";
  return apiFetch(`/phase1/politiques-publiques${q}`);
}

export function getPolitiquePublique(politiqueId, { archivedOk = false } = {}) {
  const q = archivedOk ? "?archived_ok=1" : "";
  return apiFetch(`/phase1/politiques-publiques/${encodeURIComponent(politiqueId)}${q}`);
}

/** Avant archivage : { canArchive, assignmentKinds } */
export function getPolitiqueArchiveEligibility(politiqueId) {
  return apiFetch(
    `/phase1/politiques-publiques/${encodeURIComponent(politiqueId)}/archive-eligibility`
  );
}

export function updatePolitiquePublique(politiqueId, body) {
  return apiFetch(`/phase1/politiques-publiques/${encodeURIComponent(politiqueId)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function softDeletePolitiquePublique(politiqueId) {
  return apiFetch(`/phase1/politiques-publiques/${encodeURIComponent(politiqueId)}`, {
    method: "DELETE",
  });
}

export function restorePolitiquePublique(politiqueId) {
  return apiFetch(`/phase1/politiques-publiques/${encodeURIComponent(politiqueId)}/restore`, {
    method: "POST",
  });
}

export function ensurePolitiquePublique(body) {
  return apiFetch(`/phase1/politiques-publiques/ensure`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/** Valide policyMeta (intitulé unique par département) sans créer de fiche. */
export function validatePolitiquePolicyMeta(body) {
  return apiFetch(`/phase1/politiques-publiques/validate-policy-meta`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function getPolitiqueCadrageContext(politiqueId) {
  return apiFetch(`/phase1/politiques-publiques/${encodeURIComponent(politiqueId)}/cadrage-context`);
}
