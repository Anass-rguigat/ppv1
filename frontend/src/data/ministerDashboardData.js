/**
 * Tableau de bord par ministère — intitulés et abréviations alignés sur la nomenclature gouvernementale (Maroc).
 * Chaque ministère : deux portefeuilles d’indicateurs (données illustratives) ; KPI générés par politique.
 */

function ministryPolicyContext(title, intro) {
  return `${intro}

Objectif

Renforcer le pilotage de « ${title} » à travers des indicateurs consolidés (vue prototype, données de démonstration).

Pour atteindre ces ambitions, les instruments suivants sont simulés : revues de performance, partage d’indicateurs et rapprochement avec le référentiel national.`;
}

function hash32(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** KPI déterministes par identifiant de politique (formats compatibles avec applyYearToFakeKpis). */
function buildKpisForPolicy(policyId) {
  const h = hash32(policyId);
  const r = (n) => (h + n * 1103515245) >>> 0;
  const pct = (n, lo, hi) => lo + (r(n) % (hi - lo + 1));
  const whole = 8 + (r(8) % 5);
  const frac = (r(8) >> 5) % 10;
  return [
    { label: "Taux d’exécution des programmes", value: `${pct(0, 62, 92)}%`, trend: "up", delta: "pilotage annuel", icon: "percent" },
    { label: "Délai moyen de traitement", value: `${pct(1, 14, 38)} j`, trend: "down", delta: "objectif qualité", icon: "schedule" },
    { label: "Dossiers / projets suivis", value: String(pct(2, 48, 420)), trend: "up", delta: "portefeuille actif", icon: "folder_special" },
    { label: "Enveloppe suivie", value: `${pct(3, 8, 48)} Md DH`, trend: "up", delta: "vision consolidée", icon: "account_balance_wallet" },
    { label: "Indicateurs publiés", value: String(pct(4, 12, 96)), trend: "up", delta: "référentiel ministériel", icon: "analytics" },
    { label: "Taux de conformité", value: `${pct(5, 71, 94)}%`, trend: "flat", delta: "audits internes", icon: "verified" },
    { label: "Gains d’efficience estimés", value: `${pct(6, 240, 980)} M DH`, trend: "up", delta: "optimisation", icon: "savings" },
    { label: "Indice de synthèse", value: `${pct(7, 58, 88)}/100`, trend: "up", delta: "composite", icon: "score" },
    { label: "Population couverte (programmes)", value: `${whole},${frac} M pers.`, trend: "up", delta: "périmètre cible", icon: "groups" },
    { label: "Interopérabilité des systèmes", value: `${pct(9, 68, 95)}%`, trend: "up", delta: "échanges inter-administrations", icon: "hub" },
  ];
}

/** Définition compacte : [clé, abréviation, intitulé officiel, icône, [titre politique 1, titre politique 2]]. */
const MINISTRY_SPECS = [
  ["mi", "MI", "Ministère de l'Intérieur", "shield", ["Sécurité intérieure et ordre public", "Collectivités territoriales et déconcentration"]],
  [
    "maecamre",
    "MAECAMRE",
    "Ministère des Affaires Étrangères, de la Coopération Africaine et des Marocains Résidant à l'Étranger",
    "public",
    ["Diplomatie et coopération africaine", "Marocains résidant à l'étranger : services et solidarité"],
  ],
  ["mjustice", "MJ", "Ministère de la Justice", "gavel", ["Réforme de la justice et modernisation", "Accès à la justice et exécution des décisions"]],
  ["mhai", "MHAI", "Ministère des Habous et des Affaires Islamiques", "menu_book", ["Patrimoine habous et sanctuaires", "Affaires religieuses et guidance"]],
  ["mef", "MEF", "Ministère de l'Économie et des Finances", "payments", ["Performance budgétaire", "Transformation fiscale et douanière"]],
  ["msps", "MSPS", "Ministère de la Santé et de la Protection Sociale", "health_and_safety", ["Couverture sanitaire et accès", "Protection sociale et ciblage"]],
  ["menps", "MENPS", "Ministère de l'Éducation Nationale, du Préscolaire et des Sports", "school", ["Qualité de l'enseignement et décrochage scolaire", "Préscolaire, sport scolaire et inclusion"]],
  [
    "mesrsi",
    "MESRSI",
    "Ministère de l'Enseignement Supérieur, de la Recherche Scientifique et de l'Innovation",
    "biotech",
    ["Employabilité des diplômés et filières", "Recherche scientifique et écosystème d'innovation"],
  ],
  [
    "mapmdref",
    "MAPMDREF",
    "Ministère de l'Agriculture, de la Pêche Maritime, du Développement Rural et des Eaux et Forêts",
    "agriculture",
    ["Sécurité alimentaire et filières agricoles", "Eaux, forêts et pêche maritime"],
  ],
  ["mee", "MEE", "Ministère de l'Équipement et de l'Eau", "construction", ["Infrastructures et grands ouvrages", "Eau, assainissement et sécurité hydrique"]],
  ["micom", "MIC", "Ministère de l'Industrie et du Commerce", "precision_manufacturing", ["Compétitivité industrielle et usines du futur", "Commerce intérieur et extérieur"]],
  [
    "micepp",
    "MICEPP",
    "Ministère de l'Investissement, de la Convergence et de l'Évaluation des Politiques Publiques",
    "account_balance",
    ["Attractivité et flux d'investissement", "Convergence et évaluation des politiques publiques"],
  ],
  ["mtedd", "MTEDD", "Ministère de la Transition Énergétique et du Développement Durable", "bolt", ["Énergies renouvelables et efficacité énergétique", "Adaptation climatique et économie circulaire"]],
  ["mtl", "MTL", "Ministère du Transport et de la Logistique", "local_shipping", ["Réseaux de transport et sécurité routière", "Logistique et mobilité durable"]],
  [
    "mtaess",
    "MTAESS",
    "Ministère du Tourisme, de l'Artisanat et de l'Économie Sociale et Solidaire",
    "travel_explore",
    ["Tourisme durable et attractivité des territoires", "Artisanat et économie sociale et solidaire"],
  ],
  [
    "miepeec",
    "MIEPEEC",
    "Ministère de l'Inclusion Économique, de la Petite Entreprise, de l'Emploi et des Compétences",
    "work_history",
    ["Emploi, chômage et insertion des jeunes", "Petite entreprise, auto-entrepreneuriat et compétences"],
  ],
  ["msisf", "MSISF", "Ministère de la Solidarité, de l'Insertion Sociale et de la Famille", "volunteer_activism", ["Filets sociaux et résilience des ménages", "Famille, enfance et handicap"]],
  ["mjcc", "MJCC", "Ministère de la Jeunesse, de la Culture et de la Communication", "palette", ["Politique de la jeunesse et engagement citoyen", "Patrimoine culturel, médias et communication"]],
  [
    "matnuhpv",
    "MATNUHPV",
    "Ministère de l'Aménagement du Territoire National, de l'Urbanisme, de l'Habitat et de la Politique de la Ville",
    "map",
    ["Urbanisme et développement urbain durable", "Logement, habitat et politique de la ville"],
  ],
  [
    "mtnra",
    "MTNRA",
    "Ministère de la Transformation Numérique et de la Réforme de l'Administration",
    "dns",
    ["Services en ligne et interopérabilité", "Simplification administrative et réforme de l'État"],
  ],
  ["mdb", "MDB", "Ministère Délégué chargé du Budget", "request_quote", ["Préparation et suivi budgétaire", "Performance et maîtrise des dépenses"]],
  ["mdrp", "MDRP", "Ministère Délégué chargé des Relations avec le Parlement", "how_to_vote", ["Suivi des textes de loi et concertation", "Transparence législative et appui aux commissions"]],
  ["mdtn", "MDTN", "Ministère Délégué chargé de la Transition Numérique", "smartphone", ["Identité et services numériques transverses", "Infrastructure et souveraineté numérique"]],
  ["mdi", "MDI", "Ministère Délégué chargé de l'Investissement", "rocket_launch", ["Grands projets et partenariats d'investissement", "Climat des affaires et grands comptes"]],
  ["mdmre", "MDMRE", "Ministère Délégué chargé des Marocains Résidant à l'Étranger", "flight_takeoff", ["Accompagnement et services aux MRE", "Solidarité et lien avec les communautés"]],
  ["mde", "MDE", "Ministère Délégué chargé de l'Eau", "water_drop", ["Planification et mobilisation des ressources en eau", "Assainissement et ouvrages hydrauliques"]],
];

export const MINISTRY_TREE = MINISTRY_SPECS.map(([key, abbr, label, icon, titles]) => ({
  key,
  abbr,
  label,
  icon,
  dashboardScope: "ministry",
  policies: titles.map((title, i) => ({
    id: `${key}-p${i + 1}`,
    title,
    context: ministryPolicyContext(
      title,
      `Indicateurs illustratifs pour « ${title} » — ${label} (${abbr}, données de démonstration).`,
    ),
  })),
}));

export const FAKE_KPIS_BY_MINISTRY_POLICY = Object.fromEntries(
  MINISTRY_TREE.flatMap((m) => m.policies.map((p) => [p.id, buildKpisForPolicy(p.id)])),
);
