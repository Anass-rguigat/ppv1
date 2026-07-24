export const CHECKLIST_STEP1_TITLE =
  "La checklist d'assurance qualité et de convergence est utilisé pour vérifier la cohérence de la politique par rapport aux standards des 5 principes directeurs de la convergence";

export const CHECKLIST_OBJECTIVES = {
  panelTitle: "OBJECTIFS DE LA CHECKLIST",
  intro:
    "La checklist d'assurance qualité et de convergence permet de s'assurer de l'élaboration de la politique respecte les bonnes pratiques en la matière et que la politique tient compte de la nécessité d'alignement stratégique et de prise en compte des interactions avec d'autres politiques publiques et sectorielles.",
  items: [
    {
      label: "Alignement stratégique",
      text: "la politique s'inscrit dans les stratégies nationales à long terme, les objectifs sectoriels et les engagements internationaux.",
    },
    {
      label: "Cohérence avec les priorités gouvernementales",
      text: "la politique est cohérente avec les priorités du gouvernement.",
    },
    {
      label: "Intégration des contradictions et synergies",
      text: "les compromis sont effectués pour la politique pour éviter les éventuelles contradictions et capitalise sur les synergies et complémentarités possibles entre les différentes politiques.",
    },
  ],
};

export const CHECKLIST_STRUCTURE = {
  panelTitle: "STRUCTURE DE LA CHECKLIST",
  columns: ["Cadrage", "Elaboration"],
};

export const CHECKLIST_PRINCIPLES = [
  {
    key: "responsabilite",
    title: "Responsabilité et Reddition des comptes",
    variant: "blue-dark",
    cadrage:
      "S'assurer de l'alignement national et de la responsabilité claire des parties prenantes",
    elaboration:
      "Vérifier la définition des interventions, planification, et la disponibilité des moyens",
  },
  {
    key: "evaluation",
    title: "Evaluation",
    variant: "blue-light",
    cadrage: "Intégrer les leçons des politiques précédentes dans la nouvelle initiative",
    elaboration:
      "Garantir un cadre d'évaluation robuste avec des impacts mesurables à CT, MT, et LT",
  },
  {
    key: "subsidiarite",
    title: "Subsidiarité",
    variant: "grey",
    cadrage:
      "Vérifier l'intégration des compétences territoriales dans la conception de la politique",
    elaboration:
      "Assurer l'inclusion des diagnostics et la participation des acteurs territoriaux déconcentrés",
  },
  {
    key: "solidarite",
    title: "Solidarité",
    variant: "green",
    cadrage:
      "Définir les contributions départementales et garantir le partage des données nécessaires",
    elaboration:
      "Modéliser les interdépendances politiques et formaliser les consultations des acteurs",
  },
  {
    key: "participation",
    title: "Participation",
    variant: "amber",
    cadrage: "Préciser les mécanismes et modalités de concertation et de collaboration",
    elaboration:
      "S'assurer de la consultation des instances de gouvernance et de la participation active des acteurs",
  },
];

export const CHECKLIST_FOOTER_BANNER = {
  before: "La checklist se décline en ",
  highlight:
    "une série de questions précises couvrant, pour chaque étape, les impératifs de convergence",
  after: " en lien avec chaque principe directeurs du CNCPP.",
};
