export const FORMALISATION_STEP4_TITLE =
  "Questions relatives à l'évaluation ex ante réalisée dans le cadre de la priorisation des options";

export const FORMALISATION_STEP4_SUBTITLE =
  "Complétez la politique concernée puis répondez au questionnaire guidé. Les réponses servent de support à la formalisation du projet.";

export const FORMALISATION_STEP4_PART_POLITIQUE = "Politique publique";

export const FORMALISATION_STEP4_PART_QUESTIONS =
  "Évaluation ex ante — priorisation des options";

export const FORMALISATION_EX_ANTE_TABLE_HEADERS = {
  question:
    "Questions relatives à l'évaluation ex ante réalisée dans le cadre de la priorisation des options",
  ouiNon: "Oui / Non",
  commentaires: "Réponses / Commentaires",
};

export const FORMALISATION_EX_ANTE_QUESTIONS = [
  {
    id: "optionsIdentifiees",
    text: "Toutes les options pertinentes ont-elles été identifiées ? Y compris les options innovantes et de rupture ?",
  },
  {
    id: "methodesExAnte",
    text: "Quelles méthodes d'évaluation ex ante ont été utilisées ? Sont-elles adaptées ?",
  },
  {
    id: "coutsBenefices",
    text: "Tous les coûts et bénéfices sont-ils clairement décrits et quantifiés lorsque cela est possible ?",
  },
  {
    id: "interactionsPolitiques",
    text: "Le choix des options retenues a-t-il tenu compte de manière rigoureuse des interactions avec d'autres politiques publiques et sectorielles ?",
  },
  {
    id: "risquesLimitations",
    text: "Les risques et limitations potentielles de l'option choisie ont-ils été indiqués ? Lesquels ?",
  },
  {
    id: "implicationsFinancieres",
    text: "Les implications financières des options choisies sont-elles identifiées ? Lesquelles ?",
  },
];

export function emptyFormalisationExAnteReponses() {
  const out = {};
  for (const q of FORMALISATION_EX_ANTE_QUESTIONS) {
    out[q.id] = { ouiNon: "", commentaires: "" };
  }
  return out;
}

export function emptyFormalisationContenu() {
  const out = {};
  for (const q of FORMALISATION_EX_ANTE_QUESTIONS) {
    out[`${q.id}OuiNon`] = "";
    out[`${q.id}Commentaires`] = "";
  }
  return out;
}

/** Étape politique (0) + une étape par question (1–6). */
export const FORMALISATION_WIZARD_STEP_COUNT =
  1 + FORMALISATION_EX_ANTE_QUESTIONS.length;
