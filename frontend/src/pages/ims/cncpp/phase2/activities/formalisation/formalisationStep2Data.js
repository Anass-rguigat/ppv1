import { Coins, Globe, Leaf, LineChart, Scale, SlidersHorizontal } from "lucide-react";

export const FORMALISATION_STEP2_TITLE =
  "Rappel méthodologique – L'évaluation ex-ante peut s'appuyer sur différentes méthodes de trois types";

export const EVALUATION_METHOD_COLUMNS = [
  { key: "type", label: "Types d'évaluation", icon: "file" },
  { key: "description", label: "Description", icon: "list" },
  { key: "usages", label: "Cas d'usages", icon: "target" },
  { key: "examples", label: "Exemples d'application*", icon: "briefcase" },
];

export const EVALUATION_METHOD_ROWS = [
  {
    num: 1,
    title: "Evaluation multicritère (EMC)",
    icon: Scale,
    description:
      "Approche de comparaison des options sur la base de critères qualitatif et quantitatif fixés selon les besoins sans nécessairement les convertir en valeur monétaire; chaque critère (délai, disponibilité du foncier, coût, etc.) étant pondéré en fonction de son importance.",
    usages: [
      "Utilisabilité large mais risque de subjectivité élevée dans le choix des critères et leur pondération.",
      "Lorsque les autres méthodes ne peuvent être utilisées (faute de temps, de ressources, etc.).",
    ],
    examples: ["Tous les thématiques / secteurs"],
  },
  {
    num: 2,
    title: "Evaluation Coût – Bénéfice (ECB)",
    icon: Coins,
    description:
      "Approche d'analyse des bénéfices des options par rapport à leurs coûts pour évaluer si les coûts sont compensés par les bénéfices (impact net) : tous les bénéfices et coûts sont transcrits en valeur monétaires.",
    descriptionNote:
      "(Voir en slide suivante les approches d'estimation de la valeur monétaire des facteurs non marchands).",
    usages: [
      "Recommandé dans les cas des analyses visant l'allocation optimale des ressources.",
      "Pour comparer sur une base monétaire commune les coûts et bénéfices de chaque option.",
    ],
    examples: ["Secteurs productifs"],
  },
  {
    num: 3,
    title: "Evaluation Coût – Efficacité (ECE)",
    icon: LineChart,
    description:
      "Approche d'analyse pour les options générant approximativement les mêmes bénéfices (ou des bénéfices non exprimés en valeur monétaire) ou pour comparer les bénéfices d'interventions au coût similaire.",
    usages: [
      "En substitut à l'ECB lorsqu'il est difficile de donner une valeur monétaire aux résultats (santé, etc.).",
      "Pour comparer les résultats potentiels générés par chaque option pour un coût connu d'avance.",
    ],
    examples: [
      "Secteurs productifs",
      "Secteur sociaux (Santé, Education, protection sociale)",
    ],
  },
  {
    num: 4,
    title: "Evaluation macroéconomique (EME)",
    icon: Globe,
    description:
      "Approche d'évaluation et de quantification des impacts économiques directs et indirects d'une option sur l'économie du pays (PIB, emploi, recettes fiscales, production), un secteur ou des acteurs économiques spécifiques.",
    usages: [
      "Politiques fiscales et monétaires.",
      "Politiques sociales.",
      "Certaines politiques sectorielles avec des modèles dédiés.",
    ],
    examples: [
      "Tous les thématiques / secteur et principalement les Secteurs productifs.",
    ],
  },
  {
    num: 5,
    title: "Evaluation Environnementale Stratégique (EES)",
    icon: Leaf,
    description:
      "Processus systématique d'évaluation des conséquences environnementales, sanitaires et sociales d'une politique, permettant d'en intégrer les impacts dans la prise de décision, au même titre que les considérations économiques et stratégiques.",
    usages: [
      "Secteurs ayant le potentiel d'avoir un impact significatif sur l'environnement.",
      "N'est pas une approche distincte, s'insère dans les autres pour s'assurer de la bonne prise en compte des critères environnementaux.",
    ],
    examples: [
      "Politiques dans les secteurs à fort impact environnemental tels que Energie, Transport, Agriculture.",
    ],
  },
];

export const ANALYSIS_LOGIC_TYPES = [
  {
    label: "Critères composites (tout critère)",
    icon: SlidersHorizontal,
    variant: "dark",
  },
  {
    label: "Critères économiques / monétaires",
    icon: Coins,
    variant: "medium",
  },
  {
    label: "Critères environnementaux",
    icon: Leaf,
    variant: "teal",
  },
];