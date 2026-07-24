import {
  cncppNewPolicyGuideBadge,
  CNC_PP_NEW_POLICY_GUIDE_PROGRESS_ARIA,
} from "../../../../_shared/guide/newPolicyGuideLabels";

export const ADOPTION_GUIDE_STEPS = [
  { key: "politique", label: "Politique publique" },
  { key: "politique-verify", label: "Vérification politique" },
  { key: "checklist-1", label: "Checklist — introduction" },
  { key: "checklist-2", label: "Checklist — principes" },
  { key: "checklist-3", label: "Checklist — utilisation" },
  { key: "checklist-form", label: "Checklist adoption" },
  { key: "checklist-verify", label: "Vérification checklist" },
  { key: "checklist-pdf", label: "Rapport checklist" },
  { key: "termine", label: "Parcours terminé" },
];

export const ADOPTION_GUIDE_PHASES = [
  {
    id: "politique",
    shortLabel: "Politique",
    label: "Politique publique",
    stepKeys: ["politique", "politique-verify"],
  },
  {
    id: "checklist",
    shortLabel: "Checklist",
    label: "Checklist adoption",
    stepKeys: ["checklist-1", "checklist-2", "checklist-3", "checklist-form", "checklist-verify"],
  },
  {
    id: "final",
    shortLabel: "Finalisation",
    label: "Rapport & fin",
    stepKeys: ["checklist-pdf", "termine"],
  },
];

export const ADOPTION_GUIDE_SHELL_PROPS = {
  guideSteps: ADOPTION_GUIDE_STEPS,
  guidePhases: ADOPTION_GUIDE_PHASES,
  badge: cncppNewPolicyGuideBadge(3),
  homeRoute: "/ims/cncpp/phase3",
  progressAriaLabel: CNC_PP_NEW_POLICY_GUIDE_PROGRESS_ARIA,
};
