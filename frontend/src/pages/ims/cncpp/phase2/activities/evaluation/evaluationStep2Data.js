import {
  FileText,
  TrendingUp,
  Lightbulb,
  Scale,
  Users,
  Settings,
  ClipboardList,
} from "lucide-react";

/** Colonnes : 1→4→7, 2→5, 3→6 — évite les grands espaces entre lignes. */
export const CADRAGE_COLUMNS = [
  [
    {
      num: 1,
      title: "RÉSUMÉ EXÉCUTIF",
      icon: FileText,
      bullets: [
        "Contexte",
        "Objectif de la politique",
      ],
    },
    {
      num: 4,
      title: "FINANCEMENT ET CONSIDÉRATIONS JURIDIQUES",
      icon: Scale,
      bullets: [
        "Estimation préliminaire de l'enveloppe financière et des sources de financement",
        "Considérations et implications législatives préliminaires (nouvelles et changement de législation requises, législations impactées)",
      ],
    },
    {
      num: 7,
      title: "PLAN DE SUIVI-ÉVALUATION PRÉLIMINAIRE",
      icon: ClipboardList,
      bullets: [
        "Objectifs de l'évaluation",
        "Approche, conception, méthodes de mesure, justification de l'évaluation et besoins en données",
        "Parties prenantes clés et gouvernance jalons clés",
      ],
    },
  ],
  [
    {
      num: 2,
      title: "ANALYSE DE LA SITUATION",
      icon: TrendingUp,
      bullets: [
        "Énoncé de la problématique",
        "Historique des initiatives et interventions précédentes (le cas échéant)",
        "Consultations sur l'identification de enjeux et des opportunités",
        "Défis à relever pour atteindre l'état visé",
      ],
    },
    {
      num: 5,
      title: "PRINCIPALES PARTIES PRENANTES ET GOUVERNANCE",
      icon: Users,
      bullets: [
        "Parties prenantes clés de la politique : nature, influence et intérêt de la coopération",
        "Rôle et articulation dans la politique",
      ],
    },
  ],
  [
    {
      num: 3,
      title: "PROPOSITION DE POLITIQUE PUBLIQUE ET ANALYSE",
      icon: Lightbulb,
      bullets: [
        "Recommandations d'interventions",
        "Éléments de priorisation, compromis et d'évaluations des interventions alternatives",
        "Détail des données probantes et hypothèses utilisées (économique, culturel, etc.)",
        "Éléments de l'évaluation ex-ante des résultats et changements potentiels (estimations)",
        "Exposé des consultations réalisées et des perspectives diverses",
      ],
    },
    {
      num: 6,
      title: "PLAN DE MISE EN ŒUVRE PRÉLIMINAIRE",
      icon: Settings,
      bullets: [
        "Orientations générales et jalons clés de la mise en œuvre (ex. prochaines étapes en vue de détailler le plan de mise en œuvre)",
        "Aperçu des aspects de mise en œuvre (calendrier, étapes clés, responsabilités, etc.)",
      ],
    },
  ],
];
