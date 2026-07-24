/**
 * Schéma d’affichage lecture seule — aligné sur ValidationCadrageStep3 / NoteCorpsFields.
 * @typedef {{ key: string, label: string, when?: (note: object) => boolean }} VcdDetailRow
 * @typedef {{ id: string, title: string, rows: VcdDetailRow[] }} VcdDetailSection
 */

/** @type {VcdDetailSection[]} */
export const VCD_NOTE_SECTIONS = [
  {
    id: "enjeu",
    title: "Énoncé de l'enjeu",
    rows: [
      {
        key: "enonceProbleme",
        label:
          "Quel est le problème, la situation ou l'évolution nécessitant la formulation d'une politique publique ?",
      },
      {
        key: "enonceJustification",
        label: "Quels éléments justifient la nécessité d'une intervention publique ?",
      },
      { key: "enonceCauses", label: "Quelles sont les principales causes du problème ?" },
    ],
  },
  {
    id: "interventions",
    title: "Interventions passées",
    rows: [
      {
        key: "interventionsDeja",
        label: "Des interventions ou politiques ont-elles déjà été engagées sur ce sujet ?",
      },
      {
        key: "interventionsLesquelles",
        label: "Si oui, lesquelles ?",
        when: (n) => n.interventionsDeja === "Oui",
      },
      {
        key: "interventionsInsuffisances",
        label: "Pourquoi ces interventions sont-elles jugées insuffisantes ?",
      },
    ],
  },
  {
    id: "consequences",
    title: "Conséquences de l'inaction",
    rows: [
      {
        key: "consequencesImpacts",
        label: "Quels impacts pourraient résulter de l'absence d'intervention ?",
      },
      { key: "consequencesImportanceAgir", label: "Pourquoi est-il important d'agir ?" },
      { key: "consequencesUrgence", label: "Quel est le degré d'urgence ?" },
    ],
  },
  {
    id: "objectifs",
    title: "Objectifs principaux",
    rows: [
      { key: "objectifPrincipalPolitique", label: "Quel est l'objectif principal de la politique publique ?" },
      { key: "objectifsSpecifiques", label: "Quels sont les principaux objectifs spécifiques ?" },
      { key: "resultatsAttendus", label: "Quels résultats sont attendus ?" },
    ],
  },
  {
    id: "champ",
    title: "Champ d'application",
    rows: [
      { key: "champApplication", label: "Quel est le champ d'application de la politique publique ?" },
      {
        key: "champSecteursTerritoiresPopulations",
        label: "Quels secteurs, territoires ou populations sont concernés ?",
      },
      { key: "champElementsExclus", label: "Quels éléments sont exclus du périmètre ?" },
    ],
  },
  {
    id: "gouvernance",
    title: "Mise en œuvre et gouvernance",
    rows: [
      {
        key: "pilotage",
        label: "Quelle entité assurera le pilotage de la note de politique publique ?",
      },
      {
        key: "coordination",
        label: "Un mécanisme de coordination est-il envisagé pour élaborer cette note de politique publique ?",
      },
      {
        key: "acteursAssocies",
        label: "Quels autres acteurs ou départements devront être associés ?",
      },
      { key: "budgetPrevisionnel", label: "Un budget prévisionnel est-il envisagé ?" },
    ],
  },
];
