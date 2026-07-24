export const STATUSES = [
  { id: "in_review", label: "En revue", color: "#b45309", bg: "#fef3c7" },
  { id: "validated", label: "Validée", color: "#166534", bg: "#dcfce7" },
  { id: "rejected", label: "Rejetée", color: "#b91c1c", bg: "#fee2e2" },
  { id: "published", label: "Publiée", color: "#1d4ed8", bg: "#dbeafe" },
];

/** Champs modifiables depuis la page de détail (utilisé pour le diff d'audit). */
export const EDITABLE_FIELDS = [
  { key: "nomActeur", label: "Nom de l'acteur", type: "text" },
  {
    key: "typeActeur",
    label: "Type d'acteur",
    type: "select",
    options: [
      "Institutionnel",
      "Société civile",
      "Acteur économique",
      "Académique / Recherche",
      "Partenaire international",
      "Citoyens / Bénéficiaires",
    ],
  },
  {
    key: "nature",
    label: "Nature de l'implication",
    type: "select",
    options: ["Porteur", "Consultatif", "Bénéficiaire", "Partenaire", "Opposant"],
  },
  {
    key: "influence",
    label: "Niveau d'influence",
    type: "select",
    options: ["Haute", "Moyenne", "Basse"],
  },
  { key: "enjeux", label: "Enjeux", type: "textarea" },
  { key: "contributions", label: "Contributions attendues", type: "textarea" },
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
const nextHistoryId = () => `PP-H-${String(__HISTORY_ID++).padStart(5, "0")}`;

function buildInitialHistory(row) {
  const events = [
    {
      id: nextHistoryId(),
      action: "created",
      actor: row.author,
      actorDept: row.department,
      timestamp: `${row.createdAt} · 09:18`,
      summary: "Partie prenante identifiée et soumise pour revue.",
    },
  ];

  if (row.status === "validated") {
    events.push({
      id: nextHistoryId(),
      action: "validated",
      actor: "Comité technique CNCPP",
      actorDept: "SGG",
      timestamp: `${row.updatedAt || row.createdAt} · 14:22`,
      summary: "Validation de la fiche partie prenante.",
    });
  } else if (row.status === "rejected") {
    events.push({
      id: nextHistoryId(),
      action: "rejected",
      actor: "Comité technique CNCPP",
      actorDept: "SGG",
      timestamp: `${row.updatedAt || row.createdAt} · 11:30`,
      summary: "Rejet : éléments insuffisants pour qualifier l'acteur.",
    });
  } else if (row.updatedAt) {
    events.push({
      id: nextHistoryId(),
      action: "updated",
      actor: row.author,
      actorDept: row.department,
      timestamp: `${row.updatedAt} · 17:02`,
      changes: [
        { field: "enjeux", before: "(version initiale)", after: row.enjeux },
      ],
      summary: "Mise à jour des enjeux après concertation.",
    });
  }

  return events;
}

const RAW_ROWS = [
  {
    id: "PP-2026-0231",
    author: "Aïcha Benchekroun",
    department: "Cellule cadrage",
    status: "validated",
    createdAt: "2 mai 2026",
    updatedAt: "12 mai 2026",
    nomActeur: "Ministère de la Santé",
    typeActeur: "Institutionnel",
    nature: "Porteur",
    influence: "Haute",
    enjeux:
      "Pilote la PPS et garantit l'alignement avec la stratégie sectorielle santé numérique.",
    contributions:
      "Mise à disposition des données nationales, animation des comités, validation des arbitrages.",
  },
  {
    id: "PP-2026-0230",
    author: "Karim El Idrissi",
    department: "Cellule cadrage",
    status: "in_review",
    createdAt: "6 mai 2026",
    updatedAt: "11 mai 2026",
    nomActeur: "Conseil supérieur de l'éducation",
    typeActeur: "Institutionnel",
    nature: "Consultatif",
    influence: "Haute",
    enjeux:
      "Articulation des programmes scolaires avec les objectifs de formation tout au long de la vie.",
    contributions: "Avis consultatif sur les politiques transverses et préconisations.",
  },
  {
    id: "PP-2026-0229",
    author: "Salma Tahiri",
    department: "Cellule cadrage",
    status: "in_review",
    createdAt: "10 mai 2026",
    updatedAt: null,
    nomActeur: "Régions du Royaume",
    typeActeur: "Institutionnel",
    nature: "Partenaire",
    influence: "Haute",
    enjeux: "Déclinaison territoriale et adaptation aux spécificités régionales.",
    contributions: "Co-construction des plans régionaux et exécution opérationnelle.",
  },
  {
    id: "PP-2026-0228",
    author: "Yassine Berrada",
    department: "Cellule cadrage",
    status: "validated",
    createdAt: "1 mai 2026",
    updatedAt: "8 mai 2026",
    nomActeur: "ONG environnementales",
    typeActeur: "Société civile",
    nature: "Consultatif",
    influence: "Moyenne",
    enjeux: "Veille citoyenne sur les externalités environnementales et sociales.",
    contributions: "Apport d'expertise terrain et plaidoyer pour les bonnes pratiques.",
  },
  {
    id: "PP-2026-0227",
    author: "Hicham Ouali",
    department: "Cellule cadrage",
    status: "in_review",
    createdAt: "4 mai 2026",
    updatedAt: "7 mai 2026",
    nomActeur: "Organisations patronales (CGEM)",
    typeActeur: "Acteur économique",
    nature: "Partenaire",
    influence: "Haute",
    enjeux: "Cohérence avec les besoins compétitifs des entreprises et l'emploi.",
    contributions: "Concertation, retour d'expérience sectoriel et co-financements.",
  },
  {
    id: "PP-2026-0226",
    author: "Nadia Cherkaoui",
    department: "Cellule cadrage",
    status: "rejected",
    createdAt: "3 mai 2026",
    updatedAt: "5 mai 2026",
    nomActeur: "Centrales syndicales",
    typeActeur: "Société civile",
    nature: "Opposant",
    influence: "Moyenne",
    enjeux: "Préservation des acquis sociaux et défense de l'emploi.",
    contributions: "Concertation sur les volets sociaux et conditions de mise en œuvre.",
  },
  {
    id: "PP-2026-0225",
    author: "Omar Lahlou",
    department: "Cellule cadrage",
    status: "validated",
    createdAt: "1 mai 2026",
    updatedAt: "4 mai 2026",
    nomActeur: "Universités publiques",
    typeActeur: "Académique / Recherche",
    nature: "Partenaire",
    influence: "Moyenne",
    enjeux: "Production de connaissances et formation des cadres.",
    contributions: "Études d'impact, formations spécialisées, recherche appliquée.",
  },
  {
    id: "PP-2026-0224",
    author: "Imane Naciri",
    department: "Cellule cadrage",
    status: "in_review",
    createdAt: "3 mai 2026",
    updatedAt: null,
    nomActeur: "Bailleurs internationaux (BM, BAD)",
    typeActeur: "Partenaire international",
    nature: "Partenaire",
    influence: "Haute",
    enjeux: "Mobilisation des financements et alignement avec les standards internationaux.",
    contributions: "Financement, expertise technique et appui méthodologique.",
  },
  {
    id: "PP-2026-0223",
    author: "Mehdi Bennani",
    department: "Cellule cadrage",
    status: "in_review",
    createdAt: "29 avril 2026",
    updatedAt: "2 mai 2026",
    nomActeur: "Citoyens — panel consultatif",
    typeActeur: "Citoyens / Bénéficiaires",
    nature: "Bénéficiaire",
    influence: "Basse",
    enjeux: "Acceptabilité sociale et adhésion au dispositif.",
    contributions: "Consultations participatives et retours d'usage.",
  },
];

export const INITIAL_ROWS = RAW_ROWS.map((row) => ({
  ...row,
  history: buildInitialHistory(row),
}));
