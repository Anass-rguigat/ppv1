export const CHECKLIST_STEP3_TITLE =
  "La checklist permet également à l'entité dédiée de délibération qui se tient en amont du conseil du gouv. d'examiner la politique et de la valider ou pas";

export const CHECKLIST_STEP3_SLIDES_TITLE =
  "Structure de la fiche sur la conformité de la politique par rapport à la checklist d'assurance qualité et de convergence";

export const CHECKLIST_STEP3_SLIDES = [
  { id: 1, shortLabel: "Modèle d'évaluation", pageLabel: "Page 1" },
  { id: 2, shortLabel: "Appréciations d'alignement", pageLabel: "Page 2" },
  { id: 3, shortLabel: "Notation & décisions", pageLabel: "Page 3" },
];

export const CHECKLIST_PAGE1 = {
  title: "1. Modèle d'évaluation par la checklist",
  fields: [
    { key: "politique", label: "Politique - titre/objet", fullWidth: true, placeholder: "" },
    { key: "entite", label: "Entité(s) rédactrice(s)", fullWidth: true, placeholder: "" },
    { key: "evaluateur", label: "Évaluateur(s)", fullWidth: true, placeholder: "" },
    {
      key: "dates",
      type: "dates",
      items: [
        { key: "soumission", label: "Date de soumission" },
        { key: "revue", label: "Date de revue" },
      ],
    },
  ],
  executiveSummary: {
    title: "Résumé exécutif",
    decisionLabel: "Décision :",
    decisionValue: "Non approuvé - retour pour révision",
    summaryText:
      "Résumé exécutif recueillant les réactions des rédacteurs de politiques dans un format synthétique qui permet également aux responsables de se faire une idée de l'état d'avancement de la politique.",
  },
  pageLabel: "Page 1",
};

export const CHECKLIST_PAGE2 = {
  title: "2. Appréciations de l'alignement de la politique avec les exigences et standards",
  subtitle: "Commentaires / appréciations",
  commentBullets: [
    "Retour d'information plus détaillé par section sur ce qui pourrait être mieux détaillé, nécessite un ajustement, etc.",
    "Autres précisions que l'évaluateur pourrait raisonnablement poser",
  ],
  pageLabel: "Page 2",
};

export const CHECKLIST_PAGE3 = {
  title: "3. Notation, décisions et action suggérée",
  pageLabel: "Page 3",
};

export const CHECKLIST_NOTATION = {
  scoreOptions: [1, 2, 3],
  cornerLabel: "Principe directeur",
  notationLabel: "Notation",
  principles: [
    { key: "responsabilite", shortTitle: "Reddition des comptes", variant: "blue-dark" },
    { key: "evaluation", shortTitle: "Evaluation", variant: "blue-light" },
    { key: "subsidiarite", shortTitle: "Subsidiarité", variant: "grey" },
    { key: "solidarite", shortTitle: "Solidarité", variant: "green" },
    { key: "participation", shortTitle: "Participation", variant: "amber" },
  ],
};

export const CHECKLIST_ALIGNMENT_ROWS = [
  { key: "responsabilite", title: "Responsabilité et Reddition des comptes", variant: "blue-dark" },
  { key: "evaluation", title: "Evaluation", variant: "blue-light" },
  { key: "subsidiarite", title: "Subsidiarité", variant: "grey" },
  { key: "solidarite", title: "Solidarité", variant: "green" },
  { key: "participation", title: "Participation", variant: "amber" },
];

export const CHECKLIST_DECISIONS = {
  panelTitle: "Actions recommandées",
  options: [
    { key: "approuve", label: "Approuvé", variant: "green" },
    { key: "condition", label: "Approuvé sous condition - en attente d'action", variant: "amber" },
    { key: "non-approuve", label: "Non approuvé - retour pour révision", variant: "red" },
  ],
};

export const CHECKLIST_FEEDBACK = {
  panelTitle: "Retours et recommandations aux départements",
  examplesLabel: "Exemples :",
  items: [
    "Élaborer l'évaluation des compromis au-delà du seul retour sur investissement",
    "Fournir plus de détails sur la base factuelle des recommandations",
    "Veiller à ce que les points de vue des parties prenantes manquées soient pris en compte de manière significative, etc.",
  ],
};
