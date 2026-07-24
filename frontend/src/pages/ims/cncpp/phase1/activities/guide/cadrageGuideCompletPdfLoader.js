import { getPhase1Submission } from "../../../../../../ims/phase1Api";
import { phase1DetailDisplayPayload } from "../_shared/phase1DetailViewPrimitives";
import { BRIDGE_ACTIVITY, pickProblematiquesContenu } from "../validationProblematiquesBridge";
import { loadGuidePolitiqueForDisplay } from "./cadrageGuidePolitiqueLoader";
import {
  isChampApplicationNoteEmpty,
  isGouvernanceNoteEmpty,
  pickChampApplicationNote,
  pickGouvernanceNote,
} from "./cadrageGuideValidationHelpers";

function submissionIdNum(raw) {
  if (raw === undefined || raw === null || raw === "") return NaN;
  return Number(raw);
}

/**
 * Charge toutes les fiches nécessaires au document de cadrage complet (parcours guidé).
 * @param {ReturnType<import("./cadrageGuideDraft").loadCadrageGuideDraft>} draft
 */
export async function loadCadrageGuideCompletPdfBundle(draft) {
  const { politique } = await loadGuidePolitiqueForDisplay(draft);
  const pm = politique?.policyMeta ?? draft.policyMeta ?? {};

  const fetchOrNull = async (activity, sid) => {
    if (Number.isNaN(sid)) return null;
    try {
      return await getPhase1Submission(activity, sid);
    } catch {
      return null;
    }
  };

  const probSid = submissionIdNum(draft.existingProblematiquesSubmissionId);
  const vcdSid = submissionIdNum(draft.existingValidationCadrageSubmissionId);
  const interSid = submissionIdNum(draft.existingInterdependancesSubmissionId);
  const ppSid = submissionIdNum(draft.existingPartiesPrenantesSubmissionId);
  const risSid = submissionIdNum(draft.existingRisquesSubmissionId);

  const [problematiquesRow, validationCadrageRow, interdependancesRow, partiesPrenantesRow, risquesRow] =
    await Promise.all([
      fetchOrNull(BRIDGE_ACTIVITY.PROBLEMATIQUES, probSid),
      fetchOrNull(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, vcdSid),
      fetchOrNull(BRIDGE_ACTIVITY.INTERDEPENDANCES, interSid),
      fetchOrNull(BRIDGE_ACTIVITY.PARTIES_PRENANTES, ppSid),
      fetchOrNull(BRIDGE_ACTIVITY.RISQUES, risSid),
    ]);

  const contenu = pickProblematiquesContenu(draft.contenu);
  const problematiquesDetail =
    problematiquesRow ??
    (Object.values(contenu).some((v) => String(v ?? "").trim())
      ? {
          publicId: "cadrage-guide-problematiques",
          payload: { contenu },
          politique: politique ?? undefined,
        }
      : null);

  const draftNote = {
    ...pickChampApplicationNote(draft.champApplication),
    ...pickGouvernanceNote(draft.gouvernanceNote),
  };
  const validationCadrageDetail =
    validationCadrageRow ??
    (!isChampApplicationNoteEmpty(draftNote) || !isGouvernanceNoteEmpty(draftNote)
      ? {
          publicId: "cadrage-guide-validation",
          payload: { notesCadrage: [draftNote], noteCadrage: draftNote },
          politique: politique ?? undefined,
        }
      : null);
  const interdependancesDetail = interdependancesRow;
  const partiesPrenantesDetail = partiesPrenantesRow;
  const risquesDetail = risquesRow;

  const detailMeta = {
    publicId:
      validationCadrageDetail?.publicId ||
      interdependancesDetail?.publicId ||
      problematiquesDetail?.publicId ||
      "document-cadrage",
    created_at:
      validationCadrageDetail?.created_at ||
      interdependancesDetail?.created_at ||
      problematiquesDetail?.created_at,
    updated_at:
      validationCadrageDetail?.updated_at ||
      risquesDetail?.updated_at ||
      interdependancesDetail?.updated_at,
    policyMeta: pm,
    intitulePolitique: pm?.intitulePolitique || politique?.title || "",
  };

  const missing = [];
  if (!problematiquesDetail) missing.push("problématiques");
  if (!interdependancesDetail) missing.push("interdépendances");
  if (!partiesPrenantesDetail) missing.push("parties prenantes");
  if (!risquesDetail) missing.push("risques");

  return {
    detailMeta,
    politique,
    problematiquesDetail,
    validationCadrageDetail,
    interdependancesDetail,
    partiesPrenantesDetail,
    risquesDetail,
    missing,
    ready: missing.length === 0,
  };
}
