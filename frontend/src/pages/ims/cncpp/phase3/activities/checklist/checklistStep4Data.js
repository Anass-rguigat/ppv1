export const CHECKLIST_STEP4_TITLE =
  "Checklist d'assurance qualité et de convergence — adoption";

export const CHECKLIST_STEP4_SUBTITLE =
  "Complétez la politique concernée puis répondez au questionnaire guidé par principe.";

export const CHECKLIST_STEP4_PART_POLITIQUE = "Politique publique";

export const CHECKLIST_STEP4_PART_QUESTIONS =
  "Principes de la checklist — réponses et commentaires";

export const CHECKLIST_REPONSE_OPTIONS = ["Oui", "Non", "Partiellement"];

export const CHECKLIST_ADOPTION_PRINCIPLES = [
  {
    id: "principe1",
    title: "Principes 1 — Responsabilité et Reddition des comptes",
    questions: [
      {
        id: "principe1_q1",
        text: "Quels sont les objectifs (quantitatifs et qualitatifs) à court, moyen et long terme de la politique et comment ceux-ci contribuent à la réalisation des engagements du programme gouvernemental ?",
      },
      {
        id: "principe1_q2",
        text: "Les départements cartographiés pendant le cadrage ont-ils été associés à l'élaboration ? Leurs contributions (financières, techniques, etc.) ont-elles été identifiées et convenues ?",
      },
    ],
  },
  {
    id: "principe2",
    title: "Principes 2 — Évaluation",
    questions: [
      {
        id: "principe2_q1",
        text: "L'élaboration s'est-elle appuyée sur les apprentissages des évaluations antérieures ? Lesquels ?",
      },
      {
        id: "principe2_q2",
        text: "Quelles évaluations ex-ante ont été réalisées pour construire des données probantes servant à analyser et prioriser de manière rigoureuse les interventions (ou mesures) ?",
      },
      {
        id: "principe2_q3",
        text: "Lesquelles des mesures proposées doivent faire l'objet d'expérimentation (pilotes) avant leurs généralisations ? Quels dispositifs sont prévus pour évaluer ces pilotes ?",
      },
      {
        id: "principe2_q4",
        text: "Les acteurs locaux (services déconcentrés, agences régionales, EPP régionaux) ont-ils été associés à l'élaboration de la politique ? Quelle est la question de l'évaluation et quand est-elle prévue ?",
      },
    ],
  },
  {
    id: "principe3",
    title: "Principes 3 — Subsidiarité",
    questions: [
      {
        id: "principe3_q1",
        text: "Un diagnostic territorial a-t-il été réalisé au niveau de chaque région afin de préciser les enjeux et besoins spécifiques par territoire ? Les conclusions ont-elles été prises en compte dans les recommandations finales ?",
      },
      {
        id: "principe3_q2",
        text: "Les objectifs de la politique sont-ils évaluables à terme ? Est-il prévu de réaliser une évaluation de la politique ? Quelles contributions ont-ils apportés à l'élaboration de la politique ?",
      },
    ],
  },
  {
    id: "principe4",
    title: "Principes 4 — Solidarité",
    questions: [
      {
        id: "principe4_q1",
        text: "Quelles consultations interdépartementales ont été réalisées (avec qui ? dans quel but ? avec quels canaux ?)",
      },
      {
        id: "principe4_q2",
        text: "Les synergies et complémentarités avec d'autres politiques ont-elles été exploitées dans la formulation des interventions de la politique ? Quid des conflits / compromis potentiels ?",
      },
      {
        id: "principe4_q3",
        text: "Les résultats ou impacts potentiels sont-ils correctement chiffrés en tenant compte du périmètre ?",
      },
    ],
  },
  {
    id: "principe5",
    title: "Principes 5 — Participation",
    questions: [
      {
        id: "principe5_q1",
        text: "Le CESE et autres instances de bonne gouvernance ont-elles été consultés et leurs perspectives (lesquels ?) prises en compte ?",
      },
      {
        id: "principe5_q2",
        text: "Les cibles de la politique ou populations affectées (secteur privé, société civile, ONG, Associations, Thinktank) ont-ils été consultés ? (par quel mécanisme ? dans quel but ?)",
      },
    ],
  },
];

export const CHECKLIST_ADOPTION_ALL_QUESTIONS = CHECKLIST_ADOPTION_PRINCIPLES.flatMap((p) =>
  p.questions.map((q) => ({
    ...q,
    principeId: p.id,
    principeTitle: p.title,
  }))
);

export function emptyChecklistAdoptionReponses() {
  const out = {};
  for (const q of CHECKLIST_ADOPTION_ALL_QUESTIONS) {
    out[q.id] = { reponse: "", commentaires: "" };
  }
  return out;
}

export function emptyChecklistAdoptionContenu() {
  const out = {};
  for (const q of CHECKLIST_ADOPTION_ALL_QUESTIONS) {
    out[`${q.id}Reponse`] = "";
    out[`${q.id}Commentaires`] = "";
  }
  return out;
}

export const CHECKLIST_ADOPTION_WIZARD_STEP_COUNT = 1 + CHECKLIST_ADOPTION_ALL_QUESTIONS.length;
