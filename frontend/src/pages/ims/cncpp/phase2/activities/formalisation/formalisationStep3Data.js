export const FORMALISATION_STEP3_TITLE =
  "En s'appuyant sur les résultats de l'évaluation ex ante, le choix final des mesures doit inclure les critères d'efficacité et d'efficience en plus de ceux relatifs à la cohérence";

export const CRITERIA_TABLE_OPTIONS = ["Option A", "Option B", "Option C"];

export const CRITERIA_TABLE_COLUMNS = [
  {
    key: "params",
    label: "PARAMÈTRES / OPTIONS",
    variant: "params",
  },
  {
    key: "efficacite",
    label: "EFFICACITÉ",
    variant: "efficacite",
    content:
      "Qualifier le degré d'atteinte de l'objectif de chacune des options",
  },
  {
    key: "efficience",
    label: "EFFICIENCE",
    variant: "efficience",
    content: "Estimer le coût de chacune des options",
  },
  {
    key: "coherence",
    label: "COHÉRENCE",
    variant: "coherence",
    content:
      "Impact net tenant compte des effets positifs et négatifs sur l'économie et sur d'autres politiques (synergies, complémentarités, conflits, etc.) de chacune des options",
  },
];

export const PROCESS_FOUR_STEPS = [
  {
    num: 1,
    label: "ÉTAPE 1",
    text: "Identifier l'option qui obtient le meilleur résultat en termes d'efficacité, c'est-à-dire qui répond le mieux aux objectifs définis (lien de causalité fort et crédible)",
  },
  {
    num: 2,
    label: "ÉTAPE 2",
    text: "Examiner l'efficience des différentes options et les coûts associés à leurs mises en œuvre",
  },
  {
    num: 3,
    label: "ÉTAPE 3",
    text: "Lister les impacts positifs et négatifs des options pour les variables modélisées et faire ressortir les impacts sur la cohérence (synergies, compromis, complémentarités, contradictions)",
  },
  {
    num: 4,
    label: "ÉTAPE 4",
    textParts: [
      { type: "plain", value: "Identifier l'option qui permet d'atteindre au mieux les objectifs de l'initiative en termes " },
      { type: "efficacite", value: "d'efficacité" },
      { type: "plain", value: ", " },
      { type: "efficience", value: "d'efficience" },
      { type: "plain", value: " et de " },
      { type: "coherence", value: "cohérence" },
    ],
  },
];

export const STEP3_INFO_BULLETS = [
  "Ce tableau est rempli sur la base des données issues des modèles d'estimation de l'impact ainsi que les données des approches qualitatives (avis experts...)",
  "L'importance accordée par les décideurs à l'efficacité par rapport à l'efficience est prise en compte pour arbitrer entre plusieurs options si certaines présentent de meilleurs résultats dans un domaine et moins dans l'autre",
];
