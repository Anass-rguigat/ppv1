import { apiFetch } from "./api";

export function listPhase3ChecklistAdoption(archived = false) {
  const q = archived ? "?archived=1" : "?archived=0";
  return apiFetch(`/phase3/checklist-adoption${q}`);
}

export function getPhase3ChecklistAdoption(submissionId) {
  return apiFetch(`/phase3/checklist-adoption/${encodeURIComponent(submissionId)}`);
}

export function createPhase3ChecklistAdoption(body) {
  return apiFetch("/phase3/checklist-adoption", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function updatePhase3ChecklistAdoption(submissionId, body) {
  return apiFetch(`/phase3/checklist-adoption/${encodeURIComponent(submissionId)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function decisionPhase3ChecklistAdoption(submissionId, status, rejectionReason) {
  const body = { status };
  if (status === "rejected" && rejectionReason) {
    body.rejection_reason = rejectionReason;
  }
  return apiFetch(`/phase3/checklist-adoption/${encodeURIComponent(submissionId)}/decision`, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function softDeletePhase3ChecklistAdoption(submissionId) {
  return apiFetch(`/phase3/checklist-adoption/${encodeURIComponent(submissionId)}`, {
    method: "DELETE",
  });
}

export function restorePhase3ChecklistAdoption(submissionId) {
  return apiFetch(`/phase3/checklist-adoption/${encodeURIComponent(submissionId)}/restore`, {
    method: "POST",
  });
}
