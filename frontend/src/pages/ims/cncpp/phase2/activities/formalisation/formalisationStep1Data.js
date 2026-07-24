import { BarChart3, ClipboardCheck, FileText, Search, Target } from "lucide-react";

export const MEASURE_OPTIONS = [
  { label: "Option 1", icon: ClipboardCheck },
  { label: "Option 2", icon: FileText },
  { label: "Option 3", icon: ClipboardCheck },
  { label: "Option N", icon: FileText },
];

export const PRIORITISATION_STEPS = [
  {
    num: 1,
    title: "Présélection d'options pertinentes pour une évaluation ex-ante",
    titleLines: [
      "Présélection d'options",
      "pertinentes pour une",
      "évaluation ex-ante",
    ],
    icon: Search,
    bullets: [
      [
        "Dresser une liste restreinte d'options à examiner plus en ",
        { bold: "écartant certaines options" },
        " pour lesquelles ",
        { bold: "l'évaluation d'impact n'est pas pertinente" },
        ".",
      ],
      [
        "Toutes les options retenues à ce stade doivent être ",
        { bold: "réalistes" },
        " et avoir un ",
        { bold: "impact significatif" },
        ".",
      ],
    ],
  },
  {
    num: 2,
    title: "Evaluation d'impact ex-ante (Modélisation de l'impact des options)",
    titleLines: [
      "Evaluation d'impact ex-ante",
      "(Modélisation de l'impact des options)",
    ],
    icon: BarChart3,
    bullets: [
      [
        "Evaluer chaque option en s'appuyant sur des données probantes et les parties prenantes clés pour appuyer ",
        { bold: "la prise de décision" },
        ".",
      ],
      [
        "Utiliser les méthodes d'évaluation d'impact ex-ante appropriées pour ",
        { bold: "chiffrer l'impact" },
        ".",
      ],
    ],
  },
  {
    num: 3,
    title: "Choix des options",
    titleLines: ["Choix des options"],
    icon: Target,
    bullets: [
      [
        "Comparer les ",
        { bold: "résultats des différentes options" },
        " sur base de leurs efficacité, efficience, et cohérence.",
      ],
      [
        "Choisir ",
        { bold: "l'option ou la combinaison d'options" },
        " qui répond le mieux aux objectifs.",
      ],
    ],
  },
];
