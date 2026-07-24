import { getPolitiqueCadrageContext, getPhase1Submission } from "../../../../../ims/phase1Api";
import { BRIDGE_ACTIVITY } from "./validationProblematiquesBridge";

async function fetchSubmissionDetail(activity, subSummary) {
  if (!subSummary?.id) return null;
  try {
    return await getPhase1Submission(activity, subSummary.id);
  } catch {
    return null;
  }
}

function buildBundleFromDetails({
  politique,
  problematiquesDetail,
  validationCadrageDetail,
  interdependancesDetail,
  partiesPrenantesDetail,
  risquesDetail,
}) {
  const pm =
    politique?.policyMeta ??
    validationCadrageDetail?.politique?.policyMeta ??
    problematiquesDetail?.politique?.policyMeta ??
    {};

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
    department:
      politique?.department ||
      validationCadrageDetail?.politique?.department ||
      problematiquesDetail?.politique?.department ||
      validationCadrageDetail?.department ||
      "",
    intitulePolitique:
      pm?.intitulePolitique ||
      politique?.title ||
      validationCadrageDetail?.politique?.title ||
      "",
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

/**
 * Bundle PDF document de cadrage complet à partir d'une politique publique (toutes soumissions liées).
 */
export async function loadCompletPdfBundleFromPolitiqueId(politiquePubliqueId) {
  const pid = Number(politiquePubliqueId);
  if (Number.isNaN(pid)) {
    throw new Error("Politique publique invalide");
  }

  const ctx = await getPolitiqueCadrageContext(pid);
  const subs = ctx?.submissions ?? {};

  const [
    problematiquesDetail,
    validationCadrageDetail,
    interdependancesDetail,
    partiesPrenantesDetail,
    risquesDetail,
  ] = await Promise.all([
    fetchSubmissionDetail(BRIDGE_ACTIVITY.PROBLEMATIQUES, subs.problematiques),
    fetchSubmissionDetail(BRIDGE_ACTIVITY.VALIDATION_CADRAGE, subs["validation-cadrage"]),
    fetchSubmissionDetail(BRIDGE_ACTIVITY.INTERDEPENDANCES, subs.interdependances),
    fetchSubmissionDetail(BRIDGE_ACTIVITY.PARTIES_PRENANTES, subs["parties-prenantes"]),
    fetchSubmissionDetail(BRIDGE_ACTIVITY.RISQUES, subs.risques),
  ]);

  return buildBundleFromDetails({
    politique: ctx.politique,
    problematiquesDetail,
    validationCadrageDetail,
    interdependancesDetail,
    partiesPrenantesDetail,
    risquesDetail,
  });
}

/**
 * Bundle complet à partir d'une fiche validation cadrage (liste ou enregistrement).
 */
export async function loadCompletPdfBundleFromValidationCadrageDetail(detail) {
  const pid =
    detail?.politique_publique_id ??
    detail?.politique?.id ??
    null;
  if (pid != null && !Number.isNaN(Number(pid))) {
    return loadCompletPdfBundleFromPolitiqueId(Number(pid));
  }

  return buildBundleFromDetails({
    politique: detail?.politique ?? null,
    problematiquesDetail: null,
    validationCadrageDetail: detail,
    interdependancesDetail: null,
    partiesPrenantesDetail: null,
    risquesDetail: null,
  });
}

export async function downloadCompletCadragePdfFromPolitiqueId(politiquePubliqueId) {
  const bundle = await loadCompletPdfBundleFromPolitiqueId(politiquePubliqueId);
  const { downloadCadrageGuideCompletPdf } = await import("../../../../../ims/phase1Pdf");
  await downloadCadrageGuideCompletPdf(bundle);
}

export async function downloadCompletCadragePdfFromValidationCadrageDetail(detail) {
  const bundle = await loadCompletPdfBundleFromValidationCadrageDetail(detail);
  const { downloadCadrageGuideCompletPdf } = await import("../../../../../ims/phase1Pdf");
  await downloadCadrageGuideCompletPdf(bundle);
}
