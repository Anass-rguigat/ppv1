export const CHECKLIST_STEP2_TITLE =
  "La checklist est essentiellement un outil d'autoévaluation à l'endroit des départements à utiliser tout au long du processus de cadrage et d'élaboration";

export const CHECKLIST_SCORING = {
  panelTitle: "Note par principe directeur, sur la base des réponses aux questions",
  scoreColumns: [
    { num: 1, label: "Insuffisant" },
    { num: 2, label: "Moyen" },
    { num: 3, label: "Satisfaisant" },
  ],
  rows: [
    {
      key: "responsabilite",
      title: "Responsabilité et Reddition des comptes",
      variant: "blue-dark",
      scores: [
        "Objectifs peu clairs, responsabilités mal définies, absence d'indicateurs de reddition des comptes.",
        "Objectifs partiellement clairs, responsabilités partiellement définies, indicateurs limités.",
        "Objectifs alignés sur les priorités nationales, responsabilités claires, indicateurs de performance définis.",
      ],
    },
    {
      key: "evaluation",
      title: "Evaluation",
      variant: "blue-light",
      scores: [
        "Absence de cadre d'évaluation ou d'indicateurs mesurables pour la politique.",
        "Cadre d'évaluation partiel, indicateurs incomplets ou peu opérationnels.",
        "Cadre d'évaluation robuste avec impacts mesurables à CT, MT et LT.",
      ],
    },
    {
      key: "subsidiarite",
      title: "Subsidiarité",
      variant: "grey",
      scores: [
        "Compétences territoriales peu prises en compte dans la conception de la politique.",
        "Intégration partielle des compétences et acteurs territoriaux.",
        "Intégration complète des diagnostics territoriaux et participation des acteurs déconcentrés.",
      ],
    },
    {
      key: "solidarite",
      title: "Solidarité",
      variant: "green",
      scores: [
        "Contributions départementales et partage de données insuffisants ou non formalisés.",
        "Contributions et partage de données partiellement définis entre départements.",
        "Contributions départementales claires, partage des données et interdépendances modélisées.",
      ],
    },
    {
      key: "participation",
      title: "Participation",
      variant: "amber",
      scores: [
        "Mécanismes de concertation absents ou non précisés pour la politique.",
        "Mécanismes de concertation partiellement définis, participation limitée des acteurs.",
        "Concertation formalisée, instances de gouvernance consultées, participation active des acteurs.",
      ],
    },
  ],
};

export const CHECKLIST_ACTIONS = {
  panelTitle: "Actions à prendre par les DM selon les résultats",
  items: [
    {
      key: "satisfaisant",
      title: "Satisfaisant",
      variant: "green",
      criteria: [
        "Aucun score de 1",
        "Pas plus d'un score de 2",
        "Maximum de scores de 3",
      ],
      action:
        "Le document de politique est prêt et peut être introduit pour discussion et validation auprès des instances compétentes.",
    },
    {
      key: "moyen",
      title: "Moyen",
      variant: "amber",
      criteria: [
        "Aucun score de 1",
        "Pas plus de deux scores de 2",
        "Au moins un score de 3",
      ],
      action:
        "Le département porteur apporte des ajustements (mineurs) à la politique avant de l'introduire pour discussion et validation.",
    },
    {
      key: "insuffisant",
      title: "Insuffisant",
      variant: "red",
      criteria: ["Un score de 1", "Plus de deux scores de 2", "Pas de score de 3"],
      action:
        "Le département porteur apporte des ajustements (majeurs) à la politique avant de l'introduire pour discussion et validation.",
    },
  ],
};

export const CHECKLIST_STEP2_FOOTER = {
  before: "La checklist peut être utilisée à ",
  highlight: "toutes les sous-étapes du processus d'adoption",
  after: " selon les besoins",
};
