export const STATUSES = [
  { id: "in_review", label: "En revue", color: "#b45309", bg: "#fef3c7" },
  { id: "validated", label: "Validée", color: "#166534", bg: "#dcfce7" },
  { id: "rejected", label: "Rejetée", color: "#b91c1c", bg: "#fee2e2" },
];

/** Champs modifiables depuis la page de détail (utilisé pour le diff d'audit). */
export const EDITABLE_FIELDS = [
  { key: "titreNote", label: "Titre de la note de cadrage", type: "text" },
  { key: "ppsConcernee", label: "Politique publique concernée", type: "text" },
  { key: "enonceEnjeu", label: "Énoncé de l'enjeu", type: "textarea" },
  { key: "interventionsPassees", label: "Interventions passées", type: "textarea" },
  { key: "objectifs", label: "Objectifs principaux", type: "textarea" },
  { key: "champApplication", label: "Champ d'application", type: "textarea" },
  { key: "apercu", label: "Aperçu de la note", type: "textarea" },
];

export const FIELD_LABELS = EDITABLE_FIELDS.reduce((acc, f) => {
  acc[f.key] = f.label;
  return acc;
}, {});

export function formatDateFr(d = new Date()) {
  return d.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatDateTimeFr(d = new Date()) {
  return d.toLocaleString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

let __HISTORY_ID = 1;
const nextHistoryId = () => `VC-H-${String(__HISTORY_ID++).padStart(5, "0")}`;

function buildInitialHistory(row) {
  const events = [
    {
      id: nextHistoryId(),
      action: "created",
      actor: row.author,
      actorDept: row.department,
      timestamp: `${row.createdAt} · 09:30`,
      summary: "Note de cadrage soumise pour revue.",
    },
  ];

  if (row.status === "validated") {
    events.push({
      id: nextHistoryId(),
      action: "validated",
      actor: "Comité technique CNCPP",
      actorDept: "SGG",
      timestamp: `${row.updatedAt || row.createdAt} · 15:00`,
      summary: "Validation de la note de cadrage par le comité technique.",
    });
  } else if (row.status === "rejected") {
    events.push({
      id: nextHistoryId(),
      action: "rejected",
      actor: "Comité technique CNCPP",
      actorDept: "SGG",
      timestamp: `${row.updatedAt || row.createdAt} · 11:45`,
      summary: "Rejet : note de cadrage à retravailler.",
    });
  } else if (row.updatedAt) {
    events.push({
      id: nextHistoryId(),
      action: "updated",
      actor: row.author,
      actorDept: row.department,
      timestamp: `${row.updatedAt} · 17:20`,
      changes: [
        { field: "objectifs", before: "(version initiale)", after: row.objectifs },
      ],
      summary: "Mise à jour des objectifs après concertation.",
    });
  }

  return events;
}

const RAW_ROWS = [
  {
    id: "VC-2026-0091",
    author: "Aïcha Benchekroun",
    department: "Min. Santé",
    status: "validated",
    createdAt: "2 mai 2026",
    updatedAt: "12 mai 2026",
    titreNote: "Note de cadrage — PPS Santé numérique",
    ppsConcernee: "PPS Santé numérique",
    enonceEnjeu:
      "La transformation numérique du système de santé impose une politique publique structurée pour garantir l'accès, la qualité et la sécurité des soins.",
    interventionsPassees:
      "Plan e-santé 2014-2020, dossier médical partagé, télémédecine COVID-19. Bilans mitigés sur l'interopérabilité.",
    objectifs:
      "Doter chaque citoyen d'un dossier de santé numérique, déployer la télésanté à l'échelle nationale, sécuriser les données.",
    champApplication:
      "Hôpitaux publics, cliniques privées conventionnées, professionnels de santé libéraux, citoyens bénéficiaires.",
    apercu:
      "Une note structurée sur les problématiques, le champ d'application, la mise en œuvre et les matrices Phase 1.",
  },
  {
    id: "VC-2026-0090",
    author: "Karim El Idrissi",
    department: "MEM",
    status: "in_review",
    createdAt: "6 mai 2026",
    updatedAt: "11 mai 2026",
    titreNote: "Note de cadrage — PPS Eau & Agriculture",
    ppsConcernee: "PPS Eau et agriculture durable",
    enonceEnjeu:
      "La rareté hydrique et la pression sur les ressources imposent une politique inter-sectorielle articulant agriculture et eau.",
    interventionsPassees:
      "Programme national de l'eau 2010, plan Maroc Vert, programme Génération Green 2020-2030.",
    objectifs:
      "Sécuriser la ressource hydrique, généraliser l'irrigation localisée, développer le dessalement et la réutilisation.",
    champApplication:
      "Agriculteurs, ABH, ORMVA, ONEE, opérateurs privés.",
    apercu: "Note inter-sectorielle structurée par bassin versant et filière agricole.",
  },
  {
    id: "VC-2026-0089",
    author: "Salma Tahiri",
    department: "MTIP",
    status: "in_review",
    createdAt: "10 mai 2026",
    updatedAt: null,
    titreNote: "Note de cadrage — PPS Emploi des jeunes",
    ppsConcernee: "PPS Emploi et insertion des jeunes",
    enonceEnjeu:
      "Le chômage des jeunes (NEET) reste élevé et appelle une réponse intégrée formation-insertion-entrepreneuriat.",
    interventionsPassees:
      "Programmes Idmaj, Taehil, Forsa. Bilan inégal selon les territoires.",
    objectifs:
      "Réduire le NEET de 5 points, doubler les contrats de formation par alternance, soutenir l'auto-emploi.",
    champApplication:
      "Jeunes 15-29 ans, OFPPT, ANAPEC, opérateurs privés de formation, employeurs.",
    apercu: "Première version soumise pour relecture sectorielle.",
  },
  {
    id: "VC-2026-0088",
    author: "Yassine Berrada",
    department: "MICEPP",
    status: "in_review",
    createdAt: "1 mai 2026",
    updatedAt: "8 mai 2026",
    titreNote: "Note de cadrage — PPS Décarbonation industrielle",
    ppsConcernee: "PPS Décarbonation des industries",
    enonceEnjeu:
      "La compétitivité du tissu industriel passe par sa décarbonation, alignée avec les engagements climatiques.",
    interventionsPassees: "Plan Maroc Industriel, MASEN, charte CGEM décarbonation.",
    objectifs:
      "Réduire les émissions de 35% à horizon 2035, électrification, hydrogène vert, efficacité énergétique.",
    champApplication: "Industries lourdes et moyennes, zones industrielles, opérateurs énergétiques.",
    apercu: "Cadrage budgétaire en cours sur 4 instruments financiers.",
  },
  {
    id: "VC-2026-0087",
    author: "Hicham Ouali",
    department: "METLE",
    status: "validated",
    createdAt: "4 mai 2026",
    updatedAt: "8 mai 2026",
    titreNote: "Note de cadrage — PPS Mobilité urbaine durable",
    ppsConcernee: "PPS Mobilité urbaine durable",
    enonceEnjeu:
      "L'urbanisation rapide rend nécessaire une politique de mobilité durable, multimodale et accessible.",
    interventionsPassees: "Plans de déplacement urbains régionaux, tramways de Casablanca et Rabat.",
    objectifs: "Multimodalité, électrification des flottes publiques, réduire la part de la voiture individuelle.",
    champApplication: "Aglomérations >300k hab, AOTU, opérateurs de transport.",
    apercu: "Note validée par le DG du ministère le 8 mai 2026.",
  },
  {
    id: "VC-2026-0086",
    author: "Nadia Cherkaoui",
    department: "MHPV",
    status: "rejected",
    createdAt: "3 mai 2026",
    updatedAt: "7 mai 2026",
    titreNote: "Note de cadrage — PPS Logement social",
    ppsConcernee: "PPS Logement social",
    enonceEnjeu: "L'accès au logement reste contraint pour les ménages à faible revenu.",
    interventionsPassees: "Programmes 250k logements, ville sans bidonvilles.",
    objectifs: "Accompagner 200k ménages, diversifier les produits de logement aidé.",
    champApplication: "Ménages éligibles, promoteurs publics et privés.",
    apercu: "Rejet : refonte demandée sur les critères d'éligibilité.",
  },
  {
    id: "VC-2026-0085",
    author: "Omar Lahlou",
    department: "MTNRA",
    status: "in_review",
    createdAt: "1 mai 2026",
    updatedAt: "4 mai 2026",
    titreNote: "Note de cadrage — PPS E-éducation",
    ppsConcernee: "PPS Éducation numérique",
    enonceEnjeu:
      "Le décrochage et les inégalités scolaires sont accentués par la fracture numérique.",
    interventionsPassees: "Programme GENIE, Massar, plateforme TelmidTice.",
    objectifs: "Couvrir 100% des écoles publiques en équipements et connectivité, former les enseignants.",
    champApplication: "Élèves, enseignants, AREF, opérateurs télécoms.",
    apercu: "Note soumise au comité national d'éducation.",
  },
  {
    id: "VC-2026-0084",
    author: "Imane Naciri",
    department: "MTAESS",
    status: "in_review",
    createdAt: "3 mai 2026",
    updatedAt: null,
    titreNote: "Note de cadrage — PPS Tourisme culturel",
    ppsConcernee: "PPS Tourisme et culture",
    enonceEnjeu:
      "Le tourisme culturel est sous-exploité alors qu'il représente un levier de diversification.",
    interventionsPassees: "Vision 2020 du tourisme, conventions avec les ICC.",
    objectifs:
      "Consolider 10 itinéraires patrimoniaux, doubler la part du tourisme culturel d'ici 2030.",
    champApplication: "Régions, opérateurs touristiques, gestionnaires de sites.",
    apercu: "Brouillon initial à consolider.",
  },
  {
    id: "VC-2026-0083",
    author: "Mehdi Bennani",
    department: "Ministère de la Justice",
    status: "rejected",
    createdAt: "29 avril 2026",
    updatedAt: "2 mai 2026",
    titreNote: "Note de cadrage — PPS Justice numérique",
    ppsConcernee: "PPS Justice numérique",
    enonceEnjeu:
      "La modernisation de la justice nécessite la dématérialisation et l'interopérabilité des chaînes pénale et civile.",
    interventionsPassees: "Plan d'efficience judiciaire, e-tribunal pilote.",
    objectifs: "Dématérialiser 80% des procédures, articuler avec l'identité numérique.",
    champApplication: "Tribunaux, administrations, justiciables.",
    apercu: "Rejetée : refonte demandée sur le périmètre et la gouvernance.",
  },
];

export const INITIAL_ROWS = RAW_ROWS.map((row) => ({
  ...row,
  history: buildInitialHistory(row),
}));
