export const STATUSES = [
  { id: "in_review", label: "En revue", color: "#b45309", bg: "#fef3c7" },
  { id: "validated", label: "Validée", color: "#166534", bg: "#dcfce7" },
  { id: "rejected", label: "Rejetée", color: "#b91c1c", bg: "#fee2e2" },
  { id: "published", label: "Publiée", color: "#1d4ed8", bg: "#dbeafe" },
];

/** Champs modifiables depuis la page de détail (utilisé pour le diff d'audit). */
export const EDITABLE_FIELDS = [
  { key: "libelle", label: "Libellé du risque", type: "text" },
  {
    key: "categorie",
    label: "Catégorie",
    type: "select",
    options: [
      "Budgétaire",
      "Gouvernance",
      "Légal / Réglementaire",
      "Social / Acceptabilité",
      "Données / Information",
      "Sécurité",
      "Économique",
      "Opérationnel",
      "Stratégique",
    ],
  },
  {
    key: "severite",
    label: "Sévérité",
    type: "select",
    options: ["Critique", "Élevée", "Moyenne", "Faible"],
  },
  {
    key: "probabilite",
    label: "Probabilité",
    type: "select",
    options: ["Très probable", "Probable", "Possible", "Peu probable"],
  },
  { key: "impact", label: "Impact attendu", type: "textarea" },
  { key: "mitigation", label: "Mesures de mitigation", type: "textarea" },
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
const nextHistoryId = () => `RSK-H-${String(__HISTORY_ID++).padStart(5, "0")}`;

function buildInitialHistory(row) {
  const events = [
    {
      id: nextHistoryId(),
      action: "created",
      actor: row.author,
      actorDept: row.department,
      timestamp: `${row.createdAt} · 09:24`,
      summary: "Risque identifié et soumis pour revue.",
    },
  ];

  if (row.status === "validated") {
    events.push({
      id: nextHistoryId(),
      action: "validated",
      actor: "Comité technique CNCPP",
      actorDept: "SGG",
      timestamp: `${row.updatedAt || row.createdAt} · 14:48`,
      summary: "Validation : risque retenu dans le registre.",
    });
  } else if (row.status === "rejected") {
    events.push({
      id: nextHistoryId(),
      action: "rejected",
      actor: "Comité technique CNCPP",
      actorDept: "SGG",
      timestamp: `${row.updatedAt || row.createdAt} · 11:18`,
      summary: "Rejet : risque non retenu pour le registre.",
    });
  } else if (row.updatedAt) {
    events.push({
      id: nextHistoryId(),
      action: "updated",
      actor: row.author,
      actorDept: row.department,
      timestamp: `${row.updatedAt} · 16:30`,
      changes: [
        { field: "mitigation", before: "(version initiale)", after: row.mitigation },
      ],
      summary: "Mise à jour du plan de mitigation.",
    });
  }

  return events;
}

const RAW_ROWS = [
  {
    id: "RSK-2026-0411",
    author: "Aïcha Benchekroun",
    department: "DAF",
    status: "in_review",
    createdAt: "2 mai 2026",
    updatedAt: "12 mai 2026",
    libelle: "Sous-financement du programme",
    categorie: "Budgétaire",
    severite: "Critique",
    probabilite: "Probable",
    impact:
      "Difficulté à exécuter les actions clés et risque de glissement du calendrier global.",
    mitigation:
      "Sécurisation des crédits pluriannuels et négociation d'enveloppes complémentaires avec le ministère des Finances.",
    contexte: "Note budgétaire transmise par la DAF en avril 2026.",
  },
  {
    id: "RSK-2026-0410",
    author: "Karim El Idrissi",
    department: "SGG",
    status: "validated",
    createdAt: "6 mai 2026",
    updatedAt: "11 mai 2026",
    libelle: "Conflit de gouvernance inter-ministériel",
    categorie: "Gouvernance",
    severite: "Élevée",
    probabilite: "Possible",
    impact:
      "Décisions ralenties, instructions contradictoires et perte de cohérence inter-sectorielle.",
    mitigation:
      "Mise en place d'un comité de pilotage tripartite avec arbitrage SGG.",
    contexte: "Tensions identifiées lors du dernier COTECH.",
  },
  {
    id: "RSK-2026-0409",
    author: "Salma Tahiri",
    department: "DAJ",
    status: "in_review",
    createdAt: "10 mai 2026",
    updatedAt: null,
    libelle: "Retard d'adoption réglementaire",
    categorie: "Légal / Réglementaire",
    severite: "Élevée",
    probabilite: "Probable",
    impact: "Décalage du calendrier d'application et perte de fenêtre politique.",
    mitigation:
      "Préparation anticipée des projets de textes et arbitrages SGG en parallèle.",
    contexte: "Calendrier législatif tendu sur 2026.",
  },
  {
    id: "RSK-2026-0408",
    author: "Yassine Berrada",
    department: "Cellule cadrage",
    status: "validated",
    createdAt: "1 mai 2026",
    updatedAt: "8 mai 2026",
    libelle: "Faible adhésion des bénéficiaires",
    categorie: "Social / Acceptabilité",
    severite: "Moyenne",
    probabilite: "Possible",
    impact: "Sous-utilisation du dispositif et perte d'efficacité.",
    mitigation:
      "Plan de communication ciblé et concertation continue avec les publics concernés.",
    contexte: "Retours du panel citoyen consultatif.",
  },
  {
    id: "RSK-2026-0407",
    author: "Hicham Ouali",
    department: "DSI",
    status: "in_review",
    createdAt: "4 mai 2026",
    updatedAt: "7 mai 2026",
    libelle: "Indisponibilité des données sectorielles",
    categorie: "Données / Information",
    severite: "Moyenne",
    probabilite: "Probable",
    impact: "Difficultés à mesurer l'efficacité de la PPS.",
    mitigation:
      "Convention d'échange de données et mise en place d'un entrepôt PPS.",
    contexte: "Audit qualité des données sectorielles 2026.",
  },
  {
    id: "RSK-2026-0406",
    author: "Nadia Cherkaoui",
    department: "DGCT",
    status: "validated",
    createdAt: "3 mai 2026",
    updatedAt: "5 mai 2026",
    libelle: "Capacités techniques limitées en région",
    categorie: "Opérationnel",
    severite: "Moyenne",
    probabilite: "Possible",
    impact: "Mise en œuvre territoriale hétérogène et inégalités d'accès.",
    mitigation:
      "Programme de renforcement des compétences et appui RH territorial.",
    contexte: "Cartographie des moyens régionaux.",
  },
  {
    id: "RSK-2026-0405",
    author: "Omar Lahlou",
    department: "DSI",
    status: "validated",
    createdAt: "1 mai 2026",
    updatedAt: "4 mai 2026",
    libelle: "Cyber-incident sur la plateforme PPS",
    categorie: "Sécurité",
    severite: "Critique",
    probabilite: "Possible",
    impact: "Indisponibilité du SI métier et fuite potentielle de données.",
    mitigation:
      "Audits de sécurité, plan de continuité, sauvegardes et exercices de crise.",
    contexte: "Politique nationale de cybersécurité.",
  },
  {
    id: "RSK-2026-0404",
    author: "Imane Naciri",
    department: "DAJ",
    status: "rejected",
    createdAt: "3 mai 2026",
    updatedAt: "5 mai 2026",
    libelle: "Litige avec un opérateur partenaire",
    categorie: "Légal / Réglementaire",
    severite: "Faible",
    probabilite: "Peu probable",
    impact: "Délais ponctuels sur un lot opérationnel non bloquant.",
    mitigation: "Clauses contractuelles renforcées et pilotage des SLAs.",
    contexte: "Vigilance issue d'un précédent contrat.",
  },
  {
    id: "RSK-2026-0403",
    author: "Mehdi Bennani",
    department: "DEPF",
    status: "in_review",
    createdAt: "29 avril 2026",
    updatedAt: "2 mai 2026",
    libelle: "Évolution macro-économique défavorable",
    categorie: "Économique",
    severite: "Moyenne",
    probabilite: "Possible",
    impact:
      "Pression sur les marges budgétaires et besoins d'arbitrages additionnels.",
    mitigation:
      "Scénarios de contingence et trajectoires alternatives prévues.",
    contexte: "Veille macro-économique DEPF.",
  },
];

export const INITIAL_ROWS = RAW_ROWS.map((row) => ({
  ...row,
  history: buildInitialHistory(row),
}));
