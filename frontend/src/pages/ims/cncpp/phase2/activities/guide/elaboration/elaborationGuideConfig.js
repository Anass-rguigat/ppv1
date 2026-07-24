import {
  cncppNewPolicyGuideBadge,
  CNC_PP_NEW_POLICY_GUIDE_PROGRESS_ARIA,
} from "../../../../_shared/guide/newPolicyGuideLabels";

export const ELABORATION_GUIDE_STEPS = [
  { key: "politique", label: "Politique publique" },
  { key: "politique-verify", label: "Vérification politique" },
  { key: "evaluation-1", label: "Évaluation — introduction" },
  { key: "evaluation-2", label: "Évaluation — cadre méthodologique" },
  { key: "evaluation-3", label: "Évaluation — contenu de la note" },
  { key: "evaluation-4", label: "Évaluation — formulaire" },
  { key: "evaluation-verify", label: "Vérification évaluation" },
  { key: "formalisation-1", label: "Formalisation — introduction" },
  { key: "formalisation-2", label: "Formalisation — objectifs" },
  { key: "formalisation-3", label: "Formalisation — démarche" },
  { key: "formalisation-4", label: "Formalisation — questionnaire" },
  { key: "formalisation-form", label: "Formalisation ex ante" },
  { key: "formalisation-verify", label: "Vérification formalisation" },
  { key: "document-elaboration-pdf", label: "Document d'élaboration" },
  { key: "termine", label: "Parcours terminé" },
];

export const ELABORATION_GUIDE_PHASES = [
  {
    id: "politique",
    shortLabel: "Politique",
    label: "Politique publique",
    stepKeys: ["politique", "politique-verify"],
  },
  {
    id: "evaluation",
    shortLabel: "Évaluation",
    label: "Évaluation ex ante",
    stepKeys: [
      "evaluation-1",
      "evaluation-2",
      "evaluation-3",
      "evaluation-4",
      "evaluation-verify",
    ],
  },
  {
    id: "formalisation",
    shortLabel: "Formalisation",
    label: "Formalisation ex ante",
    stepKeys: [
      "formalisation-1",
      "formalisation-2",
      "formalisation-3",
      "formalisation-4",
      "formalisation-form",
      "formalisation-verify",
    ],
  },
  {
    id: "final",
    shortLabel: "Finalisation",
    label: "Document & fin",
    stepKeys: ["document-elaboration-pdf", "termine"],
  },
];

export const ELABORATION_GUIDE_SHELL_PROPS = {
  guideSteps: ELABORATION_GUIDE_STEPS,
  guidePhases: ELABORATION_GUIDE_PHASES,
  badge: cncppNewPolicyGuideBadge(2),
  homeRoute: "/ims/cncpp/phase2",
  progressAriaLabel: CNC_PP_NEW_POLICY_GUIDE_PROGRESS_ARIA,
};
