/** Libellé commun des parcours cadrage / élaboration / adoption (phases 1–3). */
export const CNC_PP_NEW_POLICY_GUIDE_LABEL = "Démarrer une nouvelle politique";

export function cncppNewPolicyGuideBadge(phaseNumber) {
  return `${CNC_PP_NEW_POLICY_GUIDE_LABEL} — Phase ${phaseNumber}`;
}

export const CNC_PP_NEW_POLICY_GUIDE_PROGRESS_ARIA = `Progression — ${CNC_PP_NEW_POLICY_GUIDE_LABEL}`;
