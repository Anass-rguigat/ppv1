export const EVALUATION_STEP4_TITLE =
  "Rédaction de la note de politique publique selon le modèle standard";

export const EVALUATION_STEP4_PART_POLITIQUE_TITLE = "Politique publique";

export const EVALUATION_STEP4_PART_NOTE_TITLE = "Résumé exécutif et sections de la note";

export function emptyEvaluationNoteContenu() {
  return {
    contexteGeneral: "",
    objectifPrincipal: "",
    problematique: "",
    initiativesPrecedentes: "",
    initiativesPrecedentesDetail: "",
    defisContraintes: "",
    consultationsRealisees: "",
    consultationsRealiseesDetail: "",
    orientationsInterventions: "",
    appuyeesDonnees: "",
    appuyeesDonneesCommentaires: "",
    consultationsPerspectives: "",
    consultationsPerspectivesDetail: "",
    estimationCout: "",
    estimationCoutCommentaires: "",
    adaptationsJuridiques: "",
    adaptationsJuridiquesCommentaires: "",
    partiesPrenantes: "",
    rolesActeursDefinis: "",
    rolesActeursCommentaires: "",
    etapesMiseEnOeuvre: "",
    etapesMiseEnOeuvreDetail: "",
    calendrierResponsabilites: "",
    calendrierResponsabilitesDetail: "",
    objectifsSuiviEval: "",
    objectifsSuiviEvalCommentaires: "",
    indicateursSuivi: "",
    indicateursSuiviCommentaires: "",
    mecanismeGouvernance: "",
    mecanismeGouvernanceCommentaires: "",
    jalonsCles: "",
    jalonsClesCommentaires: "",
  };
}

/** Sections du formulaire note (partie 2). */
export const EVALUATION_NOTE_SECTIONS = [
  {
    id: "resume-executif",
    title: "Résumé exécutif",
    fields: [
      {
        key: "contexteGeneral",
        label: "Quel est le contexte général de la politique publique ?",
        type: "textarea",
      },
      {
        key: "objectifPrincipal",
        label: "Quel est l'objectif principal recherché ?",
        type: "textarea",
      },
    ],
  },
  {
    id: "analyse-situation",
    title: "Analyse de la situation",
    fields: [
      {
        key: "problematique",
        label: "Quelle problématique la politique publique cherche-t-elle à résoudre ?",
        type: "textarea",
      },
      {
        key: "initiativesPrecedentes",
        label: "Existe-t-il des initiatives ou interventions précédentes ?",
        type: "ouiNon",
      },
      {
        key: "initiativesPrecedentesDetail",
        label: "Si oui, lesquelles ?",
        type: "textarea",
        showIf: { key: "initiativesPrecedentes", value: "Oui" },
      },
      {
        key: "defisContraintes",
        label: "Quels principaux défis ou contraintes ont été identifiés ?",
        type: "textarea",
      },
      {
        key: "consultationsRealisees",
        label: "Des consultations ont-elles été réalisées ?",
        type: "ouiNon",
      },
      {
        key: "consultationsRealiseesDetail",
        label: "Si oui, lesquelles ?",
        type: "textarea",
        showIf: { key: "consultationsRealisees", value: "Oui" },
      },
    ],
  },
  {
    id: "proposition",
    title: "Proposition de politique publique et analyse",
    fields: [
      {
        key: "orientationsInterventions",
        label: "Quelles sont les principales orientations ou interventions proposées ?",
        type: "textarea",
      },
      {
        key: "appuyeesDonnees",
        label: "Les propositions sont-elles appuyées par des données ou hypothèses ?",
        type: "ouiNon",
      },
      {
        key: "appuyeesDonneesCommentaires",
        label: "Si oui, commentaires ?",
        type: "textarea",
        showIf: { key: "appuyeesDonnees", value: "Oui" },
      },
      {
        key: "consultationsPerspectives",
        label: "Des consultations et des perspectives ont-ils été réalisés ?",
        type: "ouiNon",
      },
      {
        key: "consultationsPerspectivesDetail",
        label: "Si oui, lesquelles ?",
        type: "textarea",
        showIf: { key: "consultationsPerspectives", value: "Oui" },
      },
    ],
  },
  {
    id: "financement",
    title: "Financement et considérations juridiques",
    fields: [
      {
        key: "estimationCout",
        label: "Une estimation préliminaire du coût existe-t-elle ?",
        type: "ouiNon",
      },
      {
        key: "estimationCoutCommentaires",
        label: "Si oui, commentaires ?",
        type: "textarea",
        showIf: { key: "estimationCout", value: "Oui" },
      },
      {
        key: "adaptationsJuridiques",
        label: "Des adaptations juridiques ou réglementaires seront-elles nécessaires ?",
        type: "ouiNon",
      },
      {
        key: "adaptationsJuridiquesCommentaires",
        label: "Si oui, commentaires ?",
        type: "textarea",
        showIf: { key: "adaptationsJuridiques", value: "Oui" },
      },
    ],
  },
  {
    id: "parties-prenantes",
    title: "Principales parties prenantes et gouvernance",
    fields: [
      {
        key: "partiesPrenantes",
        label: "Quelles sont les principales parties prenantes concernées ?",
        type: "textarea",
      },
      {
        key: "rolesActeursDefinis",
        label: "Les rôles des acteurs ont-ils été définis ?",
        type: "ouiNon",
      },
      {
        key: "rolesActeursCommentaires",
        label: "Si oui, commentaires ?",
        type: "textarea",
        showIf: { key: "rolesActeursDefinis", value: "Oui" },
      },
    ],
  },
  {
    id: "mise-en-oeuvre",
    title: "Plan de mise en œuvre préliminaire",
    fields: [
      {
        key: "etapesMiseEnOeuvre",
        label: "Les principales étapes de mise en œuvre ont-elles été identifiées ?",
        type: "ouiNon",
      },
      {
        key: "etapesMiseEnOeuvreDetail",
        label: "Si oui, lesquelles ?",
        type: "textarea",
        showIf: { key: "etapesMiseEnOeuvre", value: "Oui" },
      },
      {
        key: "calendrierResponsabilites",
        label:
          "Un calendrier préliminaire, des responsabilités institutionnelles, des étapes clés ont-elles été définies ?",
        type: "ouiNon",
      },
      {
        key: "calendrierResponsabilitesDetail",
        label: "Si oui, lesquelles ?",
        type: "textarea",
        showIf: { key: "calendrierResponsabilites", value: "Oui" },
      },
    ],
  },
  {
    id: "suivi-eval",
    title: "Plan de suivi-évaluation préliminaire",
    fields: [
      {
        key: "objectifsSuiviEval",
        label: "Des objectifs de suivi-évaluation ont-ils été définis ?",
        type: "ouiNon",
      },
      {
        key: "objectifsSuiviEvalCommentaires",
        label: "Si oui, commentaires ?",
        type: "textarea",
        showIf: { key: "objectifsSuiviEval", value: "Oui" },
      },
      {
        key: "indicateursSuivi",
        label: "Approche, indicateurs ou données de suivi ont-ils été identifiés ?",
        type: "ouiNon",
      },
      {
        key: "indicateursSuiviCommentaires",
        label: "Si oui, commentaires ?",
        type: "textarea",
        showIf: { key: "indicateursSuivi", value: "Oui" },
      },
      {
        key: "mecanismeGouvernance",
        label: "Un mécanisme de gouvernance est-il prévu ?",
        type: "ouiNon",
      },
      {
        key: "mecanismeGouvernanceCommentaires",
        label: "Si oui, commentaires ?",
        type: "textarea",
        showIf: { key: "mecanismeGouvernance", value: "Oui" },
      },
      {
        key: "jalonsCles",
        label: "Des jalons clés ont-ils été définis ?",
        type: "ouiNon",
      },
      {
        key: "jalonsClesCommentaires",
        label: "Si oui, commentaires ?",
        type: "textarea",
        showIf: { key: "jalonsCles", value: "Oui" },
      },
    ],
  },
];

/** Champs conditionnels à effacer quand le parent Oui/Non ≠ Oui. */
export const EVALUATION_NOTE_CONDITIONAL_CLEAR = {
  initiativesPrecedentes: ["initiativesPrecedentesDetail"],
  consultationsRealisees: ["consultationsRealiseesDetail"],
  appuyeesDonnees: ["appuyeesDonneesCommentaires"],
  consultationsPerspectives: ["consultationsPerspectivesDetail"],
  estimationCout: ["estimationCoutCommentaires"],
  adaptationsJuridiques: ["adaptationsJuridiquesCommentaires"],
  rolesActeursDefinis: ["rolesActeursCommentaires"],
  etapesMiseEnOeuvre: ["etapesMiseEnOeuvreDetail"],
  calendrierResponsabilites: ["calendrierResponsabilitesDetail"],
  objectifsSuiviEval: ["objectifsSuiviEvalCommentaires"],
  indicateursSuivi: ["indicateursSuiviCommentaires"],
  mecanismeGouvernance: ["mecanismeGouvernanceCommentaires"],
  jalonsCles: ["jalonsClesCommentaires"],
};
