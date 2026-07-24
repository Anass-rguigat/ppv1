import { getPhase2EvaluationNote, getPhase2FormalisationExAnte } from "../../../../../../../ims/phase2Api";

function submissionIdNum(raw) {
  if (raw === undefined || raw === null || raw === "") return NaN;
  return Number(raw);
}

/**
 * Charge les fiches nécessaires au document d'élaboration complet (parcours guidé phase 2).
 * @param {ReturnType<import("./elaborationGuideDraft").loadElaborationGuideDraft>} draft
 */
export async function loadElaborationGuideCompletPdfBundle(draft) {
  const evalSid = submissionIdNum(draft.existingEvaluationNoteSubmissionId);
  const formSid = submissionIdNum(draft.existingFormalisationSubmissionId);

  const fetchOrNull = async (fetcher, sid) => {
    if (Number.isNaN(sid)) return null;
    try {
      return await fetcher(sid);
    } catch {
      return null;
    }
  };

  const [evaluationDetail, formalisationDetail] = await Promise.all([
    fetchOrNull(getPhase2EvaluationNote, evalSid),
    fetchOrNull(getPhase2FormalisationExAnte, formSid),
  ]);

  const missing = [];
  if (!evaluationDetail) missing.push("évaluation ex ante");
  if (!formalisationDetail) missing.push("formalisation ex ante");

  return {
    evaluationDetail,
    formalisationDetail,
    missing,
    ready: missing.length === 0,
  };
}
