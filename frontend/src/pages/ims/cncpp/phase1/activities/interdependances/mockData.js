export const STATUSES = [
  { id: "in_review", label: "En revue", color: "#b45309", bg: "#fef3c7" },
  { id: "validated", label: "Validée", color: "#166534", bg: "#dcfce7" },
  { id: "rejected", label: "Rejetée", color: "#b91c1c", bg: "#fee2e2" },
  { id: "published", label: "Publiée", color: "#1d4ed8", bg: "#dbeafe" },
];

/** Champs modifiables depuis la page de détail (utilisé pour le diff d'audit). */
export const EDITABLE_FIELDS = [
  { key: "ppsPrincipale", label: "PPS principale", type: "text" },
  { key: "ppsLiee", label: "PPS liée", type: "text" },
  {
    key: "sens",
    label: "Sens de l'interdépendance",
    type: "select",
    options: ["Bidirectionnel", "Principale → liée", "Liée → principale"],
  },
  {
    key: "intensite",
    label: "Intensité",
    type: "select",
    options: ["Forte", "Moyenne", "Faible"],
  },
  { key: "resume", label: "Synthèse", type: "textarea" },
  { key: "contexte", label: "Contexte et source", type: "textarea" },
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
const nextHistoryId = () => `H-${String(__HISTORY_ID++).padStart(5, "0")}`;

function buildInitialHistory(row) {
  const events = [
    {
      id: nextHistoryId(),
      action: "created",
      actor: row.author,
      actorDept: row.department,
      timestamp: `${row.createdAt} · 09:12`,
      summary: "Interdépendance créée et soumise pour revue.",
    },
  ];

  if (row.status === "validated") {
    events.push({
      id: nextHistoryId(),
      action: "validated",
      actor: "Comité technique CNCPP",
      actorDept: "SGG",
      timestamp: `${row.updatedAt || row.createdAt} · 14:35`,
      summary: "Validation après revue technique.",
    });
  } else if (row.status === "rejected") {
    events.push({
      id: nextHistoryId(),
      action: "rejected",
      actor: "Comité technique CNCPP",
      actorDept: "SGG",
      timestamp: `${row.updatedAt || row.createdAt} · 11:05`,
      summary: "Rejet : éléments insuffisants pour valider la dépendance.",
    });
  } else if (row.updatedAt) {
    events.push({
      id: nextHistoryId(),
      action: "updated",
      actor: row.author,
      actorDept: row.department,
      timestamp: `${row.updatedAt} · 16:48`,
      changes: [
        { field: "resume", before: "(version initiale)", after: row.resume },
      ],
      summary: "Mise à jour de la synthèse après relecture.",
    });
  }

  return events;
}

const RAW_ROWS = [
  {
    id: "INT-2026-0142",
    author: "Aïcha Benchekroun",
    department: "Ministère de la Santé",
    status: "validated",
    createdAt: "2 mai 2026",
    updatedAt: "12 mai 2026",
    ppsPrincipale: "PPS Santé numérique",
    ppsLiee: "PPS Éducation et formation",
    sens: "Bidirectionnel",
    intensite: "Forte",
    resume:
      "Convergence entre les dispositifs de santé scolaire et les programmes d'orientation numérique dans les établissements.",
    contexte:
      "Atelier intersectoriel du 28 avril 2026 — consensus sur la feuille de route partagée.",
  },
  {
    id: "INT-2026-0141",
    author: "Karim El Idrissi",
    department: "MEM",
    status: "in_review",
    createdAt: "6 mai 2026",
    updatedAt: "11 mai 2026",
    ppsPrincipale: "PPS Eau et assainissement",
    ppsLiee: "PPS Agriculture durable",
    sens: "Principale → liée",
    intensite: "Forte",
    resume:
      "Allocation des ressources hydriques entre irrigation et besoins en eau potable ; arbitrage en cours entre directions.",
    contexte: "Saisie issue de la cartographie collaborative du 5 mai 2026.",
  },
  {
    id: "INT-2026-0140",
    author: "Salma Tahiri",
    department: "MTIP",
    status: "in_review",
    createdAt: "10 mai 2026",
    updatedAt: null,
    ppsPrincipale: "PPS Emploi des jeunes",
    ppsLiee: "PPS Formation professionnelle",
    sens: "Bidirectionnel",
    intensite: "Moyenne",
    resume:
      "Articulation des dispositifs d'insertion et des parcours certifiants ; besoin de validation sur les indicateurs partagés.",
    contexte: "Première version soumise pour relecture.",
  },
  {
    id: "INT-2026-0139",
    author: "Yassine Berrada",
    department: "MICEPP",
    status: "validated",
    createdAt: "1 mai 2026",
    updatedAt: "8 mai 2026",
    ppsPrincipale: "PPS Décarbonation industrielle",
    ppsLiee: "PPS Énergie renouvelable",
    sens: "Liée → principale",
    intensite: "Moyenne",
    resume:
      "Alignement des objectifs de réduction des émissions et du mix énergétique sectoriel.",
    contexte: "Aligné avec la feuille de route nationale carbone.",
  },
  {
    id: "INT-2026-0138",
    author: "Hicham Ouali",
    department: "METLE",
    status: "in_review",
    createdAt: "4 mai 2026",
    updatedAt: "7 mai 2026",
    ppsPrincipale: "PPS Mobilité urbaine durable",
    ppsLiee: "PPS Aménagement du territoire",
    sens: "Bidirectionnel",
    intensite: "Forte",
    resume:
      "Interdépendance forte entre plans de déplacement urbains et schémas d'aménagement régionaux.",
    contexte: "Atelier régional Rabat-Salé-Kénitra.",
  },
  {
    id: "INT-2026-0137",
    author: "Nadia Cherkaoui",
    department: "MHPV",
    status: "rejected",
    createdAt: "3 mai 2026",
    updatedAt: "5 mai 2026",
    ppsPrincipale: "PPS Logement social",
    ppsLiee: "PPS Inclusion économique",
    sens: "Principale → liée",
    intensite: "Faible",
    resume: "Lien jugé trop indirect après revue du comité technique.",
    contexte: "Rejet motivé : données insuffisantes sur les publics cibles.",
  },
  {
    id: "INT-2026-0136",
    author: "Omar Lahlou",
    department: "MTNRA",
    status: "validated",
    createdAt: "1 mai 2026",
    updatedAt: "4 mai 2026",
    ppsPrincipale: "PPS E-éducation",
    ppsLiee: "PPS Numérique et innovation",
    sens: "Bidirectionnel",
    intensite: "Moyenne",
    resume:
      "Dépendances sur les infrastructures réseau et la gouvernance des données éducatives.",
    contexte: "Validation transverse DSI / pédagogie.",
  },
  {
    id: "INT-2026-0135",
    author: "Imane Naciri",
    department: "MTAESS",
    status: "in_review",
    createdAt: "3 mai 2026",
    updatedAt: null,
    ppsPrincipale: "PPS Tourisme durable",
    ppsLiee: "PPS Patrimoine culturel",
    sens: "Bidirectionnel",
    intensite: "Moyenne",
    resume:
      "Itinéraires patrimoniaux et capacité d'accueil touristique — impacts croisés à préciser.",
    contexte: "En attente de compléments cartographiques.",
  },
  {
    id: "INT-2026-0134",
    author: "Mehdi Bennani",
    department: "Ministère de la Justice",
    status: "in_review",
    createdAt: "29 avril 2026",
    updatedAt: "2 mai 2026",
    ppsPrincipale: "PPS Justice numérique",
    ppsLiee: "PPS Modernisation de l'État",
    sens: "Principale → liée",
    intensite: "Forte",
    resume:
      "Dématérialisation des procédures et cadre interopérable avec les autres administrations.",
    contexte: "Revue conjointe avec la DAJ et la DSI.",
  },
];

export const INITIAL_ROWS = RAW_ROWS.map((row) => ({
  ...row,
  history: buildInitialHistory(row),
}));
