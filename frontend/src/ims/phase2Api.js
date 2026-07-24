import { apiFetch } from "./api";

export function listPhase2EvaluationNotes(archived = false) {
  const q = archived ? "?archived=1" : "?archived=0";
  return apiFetch(`/phase2/evaluation-note${q}`);
}

export function getPhase2EvaluationNote(submissionId) {
  return apiFetch(`/phase2/evaluation-note/${encodeURIComponent(submissionId)}`);
}

export function createPhase2EvaluationNote(body) {
  return apiFetch("/phase2/evaluation-note", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updatePhase2EvaluationNote(submissionId, body) {
  return apiFetch(`/phase2/evaluation-note/${encodeURIComponent(submissionId)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function decisionPhase2EvaluationNote(submissionId, status, rejectionReason) {
  const body = { status };
  if (status === "rejected" && rejectionReason) {
    body.rejection_reason = rejectionReason;
  }
  return apiFetch(`/phase2/evaluation-note/${encodeURIComponent(submissionId)}/decision`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function softDeletePhase2EvaluationNote(submissionId) {
  return apiFetch(`/phase2/evaluation-note/${encodeURIComponent(submissionId)}`, {
    method: "DELETE",
  });
}

export function restorePhase2EvaluationNote(submissionId) {
  return apiFetch(`/phase2/evaluation-note/${encodeURIComponent(submissionId)}/restore`, {
    method: "POST",
  });
}

export function listPhase2FormalisationExAnte(archived = false) {
  const q = archived ? "?archived=1" : "?archived=0";
  return apiFetch(`/phase2/formalisation-ex-ante${q}`);
}

export function getPhase2FormalisationExAnte(submissionId) {
  return apiFetch(`/phase2/formalisation-ex-ante/${encodeURIComponent(submissionId)}`);
}

export function createPhase2FormalisationExAnte(body) {
  return apiFetch("/phase2/formalisation-ex-ante", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updatePhase2FormalisationExAnte(submissionId, body) {
  return apiFetch(`/phase2/formalisation-ex-ante/${encodeURIComponent(submissionId)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function decisionPhase2FormalisationExAnte(submissionId, status, rejectionReason) {
  const body = { status };
  if (status === "rejected" && rejectionReason) {
    body.rejection_reason = rejectionReason;
  }
  return apiFetch(`/phase2/formalisation-ex-ante/${encodeURIComponent(submissionId)}/decision`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function softDeletePhase2FormalisationExAnte(submissionId) {
  return apiFetch(`/phase2/formalisation-ex-ante/${encodeURIComponent(submissionId)}`, {
    method: "DELETE",
  });
}

export function restorePhase2FormalisationExAnte(submissionId) {
  return apiFetch(`/phase2/formalisation-ex-ante/${encodeURIComponent(submissionId)}/restore`, {
    method: "POST",
  });
}
