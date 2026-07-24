import matrice1 from "../assets/matrice1.jpeg";
import analyserisque1 from "../assets/analyserisque1.jpeg";
import cartographie1 from "../assets/cartographie1.jpeg";
import { FAKE_KPIS_BY_MINISTRY_POLICY } from "./ministerDashboardData";
import { DOMAINS } from "./indicateurDomainedata";
import { REGIONS } from "./indicateurRegiondata";

/** Visuels du tableau de bord (bundlés par Vite depuis src/assets) */
export const DASHBOARD_IMAGES = {
  matrice: matrice1,
  risque: analyserisque1,
  cartographie: cartographie1,
};

export const PNE_CONTEXTE = `Le Maroc fait face à un stress hydrique structurel sans précédent. La disponibilité en eau par habitant est passée de 2 560 m³/an dans les années 1960 à seulement 565 m³/an actuellement, et devrait chuter à 480 m³/an à l'horizon 2030, un seuil bien en dessous du seuil de pénurie fixé à 1 000 m³/an. Cette situation est aggravée par six années consécutives de sécheresse (depuis 2015), entraînant une baisse drastique des apports aux barrages et une surexploitation chronique des nappes phréatiques.

C'est dans ce contexte que le Maroc a élaboré son Plan National de l'Eau (PNE) 2020-2050, déclinaison opérationnelle de la Loi-cadre sur l'eau n° 36-15 et des Hautes Orientations Royales. Le PNE constitue une feuille de route nationale à trente ans, articulée autour d'une approche intégrée combinant : développement de l'offre (barrages, dessalement, interconnexions), gestion de la demande (économies d'eau, valorisation), préservation des ressources (lutte contre la pollution, protection des écosystèmes) et renforcement de la gouvernance.

Sa première phase opérationnelle est le Programme National pour l'Approvisionnement en Eau Potable et l'Irrigation (PNAEPI) 2020-2027, doté d'un budget de 143 milliards de dirhams (environ 14,4 milliards USD), financé par l'État, les collectivités territoriales, les partenaires internationaux et le secteur privé. Le Royaume s'oriente également vers un modèle « eau – énergie – alimentation », qui relie ces trois secteurs dans une politique unifiée.

La mise en œuvre du PNE repose sur une gouvernance multi-acteurs associant l'État (ministère de l'Équipement et de l'Eau, Direction Générale de l'Eau), l'Office National de l'Électricité et de l'Eau Potable (ONEE), les Agences de Bassins Hydrauliques (ABH), les régions, les collectivités territoriales, la société civile et les acteurs économiques.

Objectif

L'objectif du Plan National de l'Eau est de garantir la sécurité hydrique du Maroc à l'horizon 2050, en assurant un accès équitable à l'eau potable, en soutenant durablement le développement socio-économique (notamment l'agriculture, qui consomme plus de 70% des ressources) et en préservant les écosystèmes.

Les objectifs stratégiques déclinés dans le PNE sont les suivants :

Objectif stratégique — Cible / Horizon
• Disposer d'une offre en eau conventionnelle et non conventionnelle supplémentaire — 2050
• Réduire la surexploitation des eaux souterraines de 50% — 2030 (équilibre en 2050)
• Réduire le taux d'envasement des barrages de 10 à 20% — 2050
• Améliorer la qualité de l'eau (réduction de la pollution >70%) — 2050
• Taux de réutilisation des eaux usées épurées proche de 30% — 2050
• Intégration quasi-totale de la population rurale dans les systèmes d'AEP structurants — 2050
• Protection de tous les sites à risque moyen à élevé contre les inondations — Avant 2040
• Mise en place d'un système d'information sur l'eau — Avant 2025

Source : Agence du Bassin Hydraulique du Tensift / PNE

Pour atteindre ces ambitions, le PNE s'appuie sur les instruments opérationnels suivants :

Développement de l'offre conventionnelle : construction de 50 nouveaux grands barrages pour porter la capacité de stockage à 34 milliards de m³ d'ici 2050, et interconnexion des bassins hydrauliques (exemple : transfert Sebou-Bouregreg).

Mobilisation des ressources non conventionnelles : objectif de 1,7 milliard de m³/an d'eau dessalée d'ici 2030, alimenté par les énergies renouvelables. Le Maroc dispose déjà de 17 stations de dessalement et lance le plus grand projet d'Afrique à Casablanca.

Rationalisation de la demande : généralisation des techniques d'irrigation économes (goutte-à-goutte), réduction des pertes dans les réseaux d'eau potable, et promotion des contrats de gestion durable des eaux souterraines.

Préservation et gouvernance : lutte contre la pollution, sauvegarde des oasis et zones humides, digitalisation des systèmes d'information, et mise en place de contrats d'eau régionaux associant tous les acteurs.`;

/** Modèle PNE (année de référence 2024) — enrichi par buildPneKpis(year) */
const KPI_PNE_BASE = [
  { label: "Stockage cible barrages", value: "34 Md m³", trend: "up", delta: "horizon 2050", icon: "water" },
  { label: "Surexploitation nappes", value: "−50%", trend: "up", delta: "vs 2020 · objectif 2030", icon: "trending_down" },
  { label: "Dessalement", value: "1,7 Md m³/an", trend: "up", delta: "objectif 2030", icon: "waves" },
  { label: "Budget PNAEPI", value: "143 Md DH", trend: "flat", delta: "2020-2027", icon: "account_balance" },
  { label: "Stations dessalement", value: "17", trend: "up", delta: "+ projets en cours", icon: "precision_manufacturing" },
  { label: "Réutilisation eaux usées", value: "~30%", trend: "up", delta: "cible 2050", icon: "recycling" },
  { label: "Réduction pollution eau", value: ">70%", trend: "up", delta: "cible 2050", icon: "science" },
  { label: "Envasement barrages", value: "−10 à −20%", trend: "up", delta: "cible 2050", icon: "landslide" },
  { label: "SIE eau", value: "En déploiement", trend: "up", delta: "avant 2025", icon: "database" },
  { label: "Disponibilité eau/habitant", value: "565 m³/an", trend: "down", delta: "vs 2 560 m³/an (1960)", icon: "person" },
];

export const KPI_PNE = KPI_PNE_BASE;

export const DASHBOARD_YEARS = [2020, 2021, 2022, 2023, 2024, 2025];
export const DEFAULT_DASHBOARD_YEAR = 2024;

/** Variantes indicatives par année (démonstration) */
export function buildPneKpis(year) {
  const y = Math.min(2025, Math.max(2020, year));
  if (y === DEFAULT_DASHBOARD_YEAR) {
    return KPI_PNE_BASE.map((k) => ({ ...k }));
  }
  const t = (y - 2020) / 5;
  const stock = `${28 + Math.round(t * 6)} Md m³`;
  const surexp = `${42 + Math.round(t * 8)}`;
  const desalN = 0.9 + t * 0.8;
  const desal = `${desalN.toFixed(1).replace(".", ",")} Md m³/an`;
  const budget = `${115 + Math.round(t * 28)} Md DH`;
  const stations = String(12 + Math.round(t * 7));
  const reuse = `${18 + Math.round(t * 12)}%`;
  const poll = `${45 + Math.round(t * 25)}%`;
  const envLow = 8 + Math.round(t * 6);
  const envHigh = 12 + Math.round(t * 8);
  const sie =
    y <= 2021 ? "Étude & cadrage" : y <= 2023 ? "En déploiement" : "Extension nationale";
  const m3hab = Math.round(620 - (y - 2020) * 12);

  return [
    { label: "Stockage cible barrages", value: stock, trend: "up", delta: `trajectoire ${y} · cible 2050`, icon: "water" },
    { label: "Surexploitation nappes", value: `−${surexp}%`, trend: "up", delta: `réduction vs 2020 · ${y}`, icon: "trending_down" },
    { label: "Dessalement", value: desal, trend: "up", delta: `objectif 1,7 · ${y}`, icon: "waves" },
    { label: "Budget PNAEPI", value: budget, trend: "flat", delta: "enveloppe 2020-2027", icon: "account_balance" },
    { label: "Stations dessalement", value: stations, trend: "up", delta: y >= 2024 ? "+ projets en cours" : `parc opérationnel · ${y}`, icon: "precision_manufacturing" },
    { label: "Réutilisation eaux usées", value: reuse, trend: "up", delta: `vers cible ~30% · ${y}`, icon: "recycling" },
    { label: "Réduction pollution eau", value: `>${poll}`, trend: "up", delta: `vers >70% · ${y}`, icon: "science" },
    { label: "Envasement barrages", value: `−${envLow} à −${envHigh}%`, trend: "up", delta: `cible 2050 · ${y}`, icon: "landslide" },
    { label: "SIE eau", value: sie, trend: y >= 2022 ? "up" : "flat", delta: y <= 2025 ? `jalon 2025 · ${y}` : "", icon: "database" },
    {
      label: "Disponibilité eau/habitant",
      value: `${m3hab} m³/an`,
      trend: "down",
      delta: `réf. ${y} · seuil pénurie 1 000 m³`,
      icon: "person",
    },
  ];
}

/**
 * Jeux d'indicateurs distincts par politique (données illustratives).
 * Formats variés : %, entiers, monétaire, délais, textes.
 */
const FAKE_KPIS_BY_POLICY = {
  "gov-1": [
    { label: "Délai moyen de traitement", value: "19 j", trend: "down", delta: "objectif 15 j", icon: "schedule" },
    { label: "Démarches dématérialisées", value: "71%", trend: "up", delta: "+6 pts vs 2023", icon: "cloud_done" },
    { label: "Guichets uniques actifs", value: "36", trend: "up", delta: "territoires couverts", icon: "hub" },
    { label: "Satisfaction usagers", value: "76%", trend: "up", delta: "enquête annuelle", icon: "sentiment_satisfied" },
    { label: "Conformité réglementaire", value: "92%", trend: "flat", delta: "audits internes", icon: "fact_check" },
    { label: "Heures de formation agents", value: "38500 h", trend: "up", delta: "plan capacité 2024", icon: "school" },
    { label: "Projets SI livrés", value: "27", trend: "up", delta: "dont 9 critiques", icon: "deployed_code" },
    { label: "Indice « sans papier »", value: "61%", trend: "up", delta: "administration verte", icon: "description" },
    { label: "Contentieux / 10k dossiers", value: "11", trend: "down", delta: "médiation renforcée", icon: "gavel" },
    { label: "Interopérabilité (API)", value: "84%", trend: "up", delta: "référentiel national", icon: "api" },
  ],
  "gov-2": [
    { label: "Jeux de données ouverts", value: "534", trend: "up", delta: "portail national", icon: "database" },
    { label: "Consultations publiques", value: "41", trend: "up", delta: "projets de loi & schémas", icon: "forum" },
    { label: "Budgets participatifs", value: "18 Md DH", trend: "up", delta: "collectivités pilotes", icon: "savings" },
    { label: "Plaintes traitées < 30 j", value: "79%", trend: "up", delta: "médiateur État", icon: "mark_email_read" },
    { label: "Médiation réussie", value: "66%", trend: "flat", delta: "hors tribunal", icon: "handshake" },
    { label: "Rapports d'impact publiés", value: "72", trend: "up", delta: "textes sociaux", icon: "analytics" },
    { label: "Score accessibilité web", value: "81%", trend: "up", delta: "RGAA renforcé", icon: "accessibility_new" },
    { label: "Archives électroniques", value: "47%", trend: "up", delta: "déclassement papier", icon: "inventory_2" },
    { label: "Signalements éthique", value: "1 180", trend: "flat", delta: "canal protégé", icon: "report" },
    { label: "Réunions CESE / an", value: "15", trend: "up", delta: "concertation élargie", icon: "groups" },
  ],
  "eco-1": [
    { label: "IDE nets", value: "18,4 Md USD", trend: "up", delta: "flux entrants", icon: "flight_land" },
    { label: "Parts PME exportatrices", value: "23%", trend: "up", delta: "programme Atlas", icon: "rocket_launch" },
    { label: "Indice de compétitivité", value: "64,2", trend: "up", delta: "score synthétique", icon: "trending_up" },
    { label: "Délai import frontière", value: "42 h", trend: "down", delta: "guichet unique", icon: "local_shipping" },
    { label: "Taux d'incorporation locale", value: "38%", trend: "up", delta: "industrie manufacturière", icon: "precision_manufacturing" },
    { label: "Brevets déposés", value: "1 240", trend: "up", delta: "OMPIC", icon: "lightbulb" },
    { label: "Clusters sectoriels", value: "12", trend: "flat", delta: "R&D + formation", icon: "scatter_plot" },
    { label: "Contrats PPP signés", value: "7", trend: "up", delta: "infrastructures", icon: "handshake" },
    { label: "Score facilité des affaires", value: "71", trend: "up", delta: "classement Doing Business", icon: "business_center" },
    { label: "Capitaux venture (startup)", value: "96 M USD", trend: "up", delta: "écosystème innovation", icon: "currency_bitcoin" },
  ],
  "eco-2": [
    { label: "Taux d'emploi cible", value: "48%", trend: "up", delta: "population active", icon: "work" },
    { label: "Créations d'entreprises", value: "62000", trend: "up", delta: "PME & auto-entrepreneurs", icon: "storefront" },
    { label: "Taux de survie à 3 ans", value: "58%", trend: "up", delta: "accompagnement OFPPT", icon: "trending_flat" },
    { label: "Prêts garantis PME", value: "8,2 Md DH", trend: "up", delta: "lignes dédiées", icon: "account_balance" },
    { label: "Places en alternance", value: "28400", trend: "up", delta: "contrats pro", icon: "school" },
    { label: "Femmes dirigeantes PME", value: "31%", trend: "up", delta: "objectif parité", icon: "woman" },
    { label: "Incubateurs actifs", value: "44", trend: "up", delta: "régions", icon: "science" },
    { label: "Chiffre d'affaires PME export", value: "14 Md DH", trend: "up", delta: "hors phosphate", icon: "public" },
    { label: "Réduction temps formalités", value: "−35%", trend: "up", delta: "guichet entreprise", icon: "timer" },
    { label: "Secteurs prioritaires couverts", value: "9", trend: "flat", delta: "plan Marshall PME", icon: "category" },
  ],
  "soc-1": [
    { label: "Couverture RAMED élargie", value: "11,2 M pers.", trend: "up", delta: "bénéficiaires", icon: "health_and_safety" },
    { label: "Taux scolarisation secondaire", value: "79%", trend: "up", delta: "rural inclus", icon: "cast_for_education" },
    { label: "File attente CHU (jours)", value: "12", trend: "down", delta: "téléconsultation", icon: "local_hospital" },
    { label: "Minima sociaux versés", value: "2,8 M foyers", trend: "flat", delta: "réforme ciblée", icon: "family_restroom" },
    { label: "Crèches publiques", value: "1 860", trend: "up", delta: "offre petite enfance", icon: "child_care" },
    { label: "Personnes âgées accompagnées", value: "340 000", trend: "up", delta: "services à domicile", icon: "elderly" },
    { label: "Logements sociaux livrés", value: "24 500", trend: "up", delta: "programme 2024", icon: "apartment" },
    { label: "Taux pauvreté multidimensionnelle", value: "18%", trend: "down", delta: "enquête HCP", icon: "balance" },
    { label: "Cantines scolaires", value: "6 200", trend: "up", delta: "éducation inclusive", icon: "restaurant" },
    { label: "Handicap : accessibilité", value: "54%", trend: "up", delta: "ERP conformes", icon: "accessible" },
  ],
  "soc-2": [
    { label: "Taux alphabétisation 15+", value: "74%", trend: "up", delta: "programme national", icon: "menu_book" },
    { label: "Diplômés STEM / an", value: "48 000", trend: "up", delta: "ingénierie & IT", icon: "biotech" },
    { label: "Heures formation continue", value: "12 M h", trend: "up", delta: "secteur privé", icon: "model_training" },
    { label: "Écoles du futur équipées", value: "1 120", trend: "up", delta: "classes numériques", icon: "smart_display" },
    { label: "Taux réussite baccalauréat", value: "69%", trend: "up", delta: "toutes séries", icon: "emoji_events" },
    { label: "Apprentis inscrits", value: "54 000", trend: "up", delta: "CFA & entreprises", icon: "engineering" },
    { label: "MOOC certifiants", value: "38", trend: "up", delta: "plateforme nationale", icon: "video_library" },
    { label: "Enseignants formés (IFMs)", value: "22 000", trend: "up", delta: "compétences pédagogiques", icon: "co_present" },
    { label: "Insertion à 6 mois (BTS)", value: "61%", trend: "up", delta: "suivi début carrière", icon: "work_history" },
    { label: "Part filières pro en LP", value: "44%", trend: "up", delta: "lycées professionnels", icon: "construction" },
  ],
  "tech-1": [
    { label: "Couverture fibre (ménages)", value: "67%", trend: "up", delta: "rural prioritaire", icon: "cable" },
    { label: "Services cloud souverains", value: "214", trend: "up", delta: "administrations", icon: "cloud" },
    { label: "Identité numérique active", value: "8,4 M", trend: "up", delta: "comptes vérifiés", icon: "badge" },
    { label: "Démarches 100 % en ligne", value: "312", trend: "up", delta: "catalogue national", icon: "touch_app" },
    { label: "Startups tech enregistrées", value: "1 080", trend: "up", delta: "écosystème", icon: "rocket_launch" },
    { label: "Datacenters certifiés", value: "14", trend: "up", delta: "Tier III+", icon: "dns" },
    { label: "Budget transformation num.", value: "3 Md DH", trend: "up", delta: "fonction publique", icon: "payments" },
    { label: "API interministérielles", value: "186", trend: "up", delta: "échange sécurisé", icon: "hub" },
    { label: "Projets IA pilotes", value: "47", trend: "up", delta: "santé & justice", icon: "psychology" },
    { label: "Score cyber maturité", value: "58%", trend: "up", delta: "audit ANSSI", icon: "security" },
  ],
  "tech-2": [
    { label: "Incidents majeurs traités < 4h", value: "88%", trend: "up", delta: "SOC national", icon: "shield_lock" },
    { label: "Certifications ISO 27001", value: "126", trend: "up", delta: "opérateurs critiques", icon: "verified_user" },
    { label: "Fuites de données signalées", value: "34", trend: "down", delta: "année glissante", icon: "warning" },
    { label: "Personnels CERT formés", value: "2 100", trend: "up", delta: "exercices red team", icon: "groups" },
    { label: "Hébergement données perso.", value: "72%", trend: "up", delta: "sur territoire national", icon: "flag" },
    { label: "Audits de code sécurisé", value: "890", trend: "up", delta: "applications critiques", icon: "code" },
    { label: "Budget cyber dédié", value: "640 M DH", trend: "up", delta: "État & OP", icon: "account_balance_wallet" },
    { label: "Conformité RGPD-like", value: "76%", trend: "up", delta: "secteurs régulés", icon: "policy" },
    { label: "Phishing bloqué (M)", value: "420 M", trend: "up", delta: "filtres messagerie", icon: "mail_lock" },
    { label: "Jeux de reprise (DR)", value: "18", trend: "flat", delta: "scénarios nationaux", icon: "replay" },
  ],
  climat: [
    { label: "Émissions GES (réf.)", value: "−18% vs 2010", trend: "up", delta: "trajectoire NDC", icon: "cloud" },
    { label: "Capacités renouvelables", value: "40%", trend: "up", delta: "mix électrique", icon: "solar_power" },
    { label: "Projets d'adaptation lancés", value: "127", trend: "up", delta: "régions vulnérables", icon: "thunderstorm" },
    { label: "Finance climat mobilisée", value: "4,2 Md USD", trend: "up", delta: "bilateral & FVC", icon: "payments" },
    { label: "Forêts restaurées (k ha)", value: "142", trend: "up", delta: "reboisement", icon: "forest" },
    { label: "Véhicules bas carbone", value: "8 200", trend: "up", delta: "flotte publique", icon: "electric_car" },
    { label: "Plans climat territoriaux", value: "56", trend: "up", delta: "communes engagées", icon: "map" },
    { label: "Alerte précoce (sites)", value: "89", trend: "up", delta: "inondations & sécheresse", icon: "notifications_active" },
    { label: "Éducation climat (écoles)", value: "3 400", trend: "up", delta: "ateliers annuels", icon: "school" },
    { label: "Indice résilience", value: "62/100", trend: "up", delta: "cadre national", icon: "shield" },
  ],
  eee: [
    { label: "Économies cumulées", value: "2,8 TWh/an", trend: "up", delta: "bâtiments & industrie", icon: "bolt" },
    { label: "Bâtiments labellisés", value: "1 240", trend: "up", delta: "RT 2021+", icon: "apartment" },
    { label: "Audits énergétiques", value: "3 800", trend: "up", delta: "PME industrielles", icon: "engineering" },
    { label: "Lampes LED (M unités)", value: "18", trend: "up", delta: "programme public", icon: "light_mode" },
    { label: "Chauffe-eau solaires", value: "240 000", trend: "up", delta: "résidentiel", icon: "wb_sunny" },
    { label: "ISO 50001 certifiées", value: "86", trend: "up", delta: "sites industriels", icon: "verified" },
    { label: "Réduction conso publique", value: "−22%", trend: "up", delta: "2015-2024", icon: "trending_down" },
    { label: "COP moyen climatisation", value: "4,1", trend: "up", delta: "nouveaux équipements", icon: "ac_unit" },
    { label: "Subventions efficacité", value: "420 M DH", trend: "flat", delta: "fonds dédié", icon: "savings" },
    { label: "Formations techniciens FEE", value: "5 600", trend: "up", delta: "réseau national", icon: "construction" },
  ],
  "bas-carbone": [
    { label: "Bilan carbone sectoriel", value: "−12% / an", trend: "up", delta: "industrie lourde", icon: "factory" },
    { label: "Crédits carbone (kt CO₂)", value: "840", trend: "up", delta: "projets certifiés", icon: "eco" },
    { label: "Hydrogène vert (MW)", value: "180", trend: "up", delta: "pilotes industriels", icon: "science" },
    { label: "Ciment bas carbone", value: "34%", trend: "up", delta: "part production", icon: "foundation" },
    { label: "Captage & stockage (pilot)", value: "0,4 Mt", trend: "up", delta: "démo CCS", icon: "compress" },
    { label: "Achats publics verts", value: "47%", trend: "up", delta: "critères CO₂", icon: "shopping_cart" },
    { label: "Mobilité décarbonée", value: "28%", trend: "up", delta: "transports urbains", icon: "directions_bus" },
    { label: "Empreinte export (ICV)", value: "−8%", trend: "up", delta: "chaînes valeur", icon: "public" },
    { label: "Budget R&D bas carbone", value: "210 M DH", trend: "up", delta: "centres recherche", icon: "biotech" },
    { label: "Entreprises engagées", value: "1 450", trend: "up", delta: "charte volontaire", icon: "diversity_3" },
  ],
  portuaire: [
    { label: "Trafic conteneurs (M TEU)", value: "7,8", trend: "up", delta: "ports royaux", icon: "inventory" },
    { label: "Temps d'escale moyen", value: "14 h", trend: "down", delta: "digitalisation", icon: "anchor" },
    { label: "Omnibranches électrifiées", value: "62%", trend: "up", delta: "cold ironing", icon: "electrical_services" },
    { label: "Dredging volumes (M m³)", value: "42", trend: "flat", delta: "chenaux sécurisés", icon: "water" },
    { label: "Indice vert portuaire", value: "71/100", trend: "up", delta: "IMO alignment", icon: "eco" },
    { label: "Emplois directs", value: "48 000", trend: "up", delta: "écosystème logistique", icon: "groups" },
    { label: "Zones logistiques liées", value: "24", trend: "up", delta: "dry ports", icon: "local_shipping" },
    { label: "Invest. infrastructure", value: "5,6 Md DH", trend: "up", delta: "2020-2027", icon: "construction" },
    { label: "Navires « green » accueillis", value: "1 120", trend: "up", delta: "réduction SOx", icon: "sailing" },
    { label: "Interopérabilité douanière", value: "91%", trend: "up", delta: "guichet unique", icon: "sync_alt" },
  ],
  green: [
    { label: "Jeunes mobilisés (projets)", value: "86 000", trend: "up", delta: "incubateurs verts", icon: "park" },
    { label: "Ha restaurés (écosystèmes)", value: "18 400", trend: "up", delta: "zones dégradées", icon: "grass" },
    { label: "Entreprises accompagnées", value: "2 300", trend: "up", delta: "circulaire & bio", icon: "store" },
    { label: "Emplois verts créés", value: "12 400", trend: "up", delta: "estimation nette", icon: "work" },
    { label: "Tonnes déchets évitées", value: "340 000", trend: "up", delta: "prévention", icon: "delete_sweep" },
    { label: "Microcrédits verts", value: "190 M DH", trend: "up", delta: "banques partenaires", icon: "account_balance" },
    { label: "Ateliers sensibilisation", value: "4 200", trend: "up", delta: "écoles & universités", icon: "campaign" },
    { label: "Labels « Green » délivrés", value: "680", trend: "up", delta: "produits & services", icon: "label" },
    { label: "Coopératives rurales", value: "520", trend: "up", delta: "agroécologie", icon: "agriculture" },
    { label: "Indice biodiversité locale", value: "+14%", trend: "up", delta: "suivi communautaire", icon: "pets" },
  ],
};

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

/** Ajuste légèrement quelques formats selon l'année (illustratif) — réutilisable (ministères, etc.) */
export function applyYearToFakeKpis(rows, year) {
  const dy = year - DEFAULT_DASHBOARD_YEAR;
  const prevY = year - 1;

  return rows.map((row, i) => {
    const out = { ...row };
    const v = row.value;

    const pct = /^(\d+)%$/.exec(v);
    if (pct) {
      const n = parseInt(pct[1], 10);
      const nn = clamp(n + dy * (1 + (i % 3)) + (i % 2 === 0 ? 0 : -1), 5, 99);
      out.value = `${nn}%`;
      out.trend = nn > n ? "up" : nn < n ? "down" : row.trend;
      out.delta =
        dy === 0 ? row.delta : `${nn - n >= 0 ? "+" : ""}${nn - n} pts vs ${prevY}`;
      return out;
    }

    const decPct = /^(\d+),(\d+)%$/.exec(v);
    if (decPct) {
      const n = parseFloat(`${decPct[1]}.${decPct[2]}`);
      const nn = clamp(n + dy * 0.35, 0, 99);
      out.value = `${nn.toFixed(1).replace(".", ",")}%`;
      out.trend = nn > n ? "up" : nn < n ? "down" : row.trend;
      out.delta = dy === 0 ? row.delta : `évolution vs ${prevY}`;
      return out;
    }

    const days = /^(\d+)\s*j$/.exec(v);
    if (days) {
      const n = parseInt(days[1], 10);
      const nn = clamp(n - dy * 2, 8, 90);
      out.value = `${nn} j`;
      out.trend = nn < n ? "down" : nn > n ? "up" : row.trend;
      out.delta = dy === 0 ? row.delta : `réf. ${year}`;
      return out;
    }

    const hours = /^(\d+)\s*h$/.exec(v);
    if (hours) {
      const n = parseInt(hours[1], 10);
      if (n >= 8 && n <= 200) {
        const nn = clamp(n - dy * 2, 8, 200);
        out.value = `${nn} h`;
        out.delta = dy === 0 ? row.delta : `réf. ${year}`;
        return out;
      }
      if (n >= 1000) {
        const nn = clamp(n + dy * 800, 5000, 200000);
        out.value = `${nn} h`;
        out.delta = dy === 0 ? row.delta : `réf. ${year}`;
        return out;
      }
    }

    const mh = /^(\d+)\s*M h$/.exec(v);
    if (mh) {
      const n = parseInt(mh[1], 10);
      out.value = `${clamp(n + dy, 8, 22)} M h`;
      out.delta = dy === 0 ? row.delta : `réf. ${year}`;
      return out;
    }

    const mdh = /^(\d+)\s*Md DH$/.exec(v);
    if (mdh) {
      const n = parseInt(mdh[1], 10);
      out.value = `${clamp(n + dy * 2, 3, 99)} Md DH`;
      out.delta = dy === 0 ? row.delta : `réf. ${year}`;
      return out;
    }

    const musd = /^(\d+)\s*M USD$/.exec(v);
    if (musd) {
      const n = parseInt(musd[1], 10);
      out.value = `${clamp(n + dy * 6, 20, 250)} M USD`;
      out.delta = dy === 0 ? row.delta : `réf. ${year}`;
      return out;
    }

    const mdusd = /^(\d+),(\d+)\s*Md USD$/.exec(v);
    if (mdusd) {
      const n = parseFloat(`${mdusd[1]}.${mdusd[2]}`);
      const nn = clamp(n + dy * 0.25, 8, 40);
      out.value = `${nn.toFixed(1).replace(".", ",")} Md USD`;
      out.delta = dy === 0 ? row.delta : `réf. ${year}`;
      return out;
    }

    const mdhSmall = /^(\d+)\s*M DH$/.exec(v);
    if (mdhSmall) {
      const n = parseInt(mdhSmall[1], 10);
      out.value = `${clamp(n + dy * 20, 120, 1200)} M DH`;
      out.delta = dy === 0 ? row.delta : `réf. ${year}`;
      return out;
    }

    const mPers = /^(\d+),(\d+)\s*M pers\.$/.exec(v);
    if (mPers) {
      const n = parseFloat(`${mPers[1]}.${mPers[2]}`);
      const nn = clamp(n + dy * 0.07, 8, 16);
      out.value = `${nn.toFixed(1).replace(".", ",")} M pers.`;
      out.delta = dy === 0 ? row.delta : `réf. ${year}`;
      return out;
    }

    const score = /^(\d+),(\d+)$/.exec(v);
    if (score && !v.includes("%")) {
      const n = parseFloat(`${score[1]}.${score[2]}`);
      const nn = clamp(n + dy * 0.2, 35, 95);
      out.value = nn.toFixed(1).replace(".", ",");
      out.trend = nn > n ? "up" : nn < n ? "down" : row.trend;
      out.delta = dy === 0 ? row.delta : `réf. ${year}`;
      return out;
    }

    const over100 = /^(\d+)\/100$/.exec(v);
    if (over100) {
      const n = parseInt(over100[1], 10);
      const nn = clamp(n + dy, 40, 98);
      out.value = `${nn}/100`;
      out.trend = nn > n ? "up" : nn < n ? "down" : row.trend;
      out.delta = dy === 0 ? row.delta : `réf. ${year}`;
      return out;
    }

    const spacedInt = /^(\d{1,3}(?:\s\d{3})+)$/.exec(v);
    if (spacedInt) {
      const n = parseInt(spacedInt[1].replace(/\s/g, ""), 10);
      const nn = clamp(n + dy * (200 + (i % 7) * 50), 0, 2_000_000);
      out.value = nn.toLocaleString("fr-FR");
      out.trend = nn > n ? "up" : nn < n ? "down" : row.trend;
      out.delta = dy === 0 ? row.delta : `réf. ${year}`;
      return out;
    }

    const plain = /^(\d+)$/.exec(v);
    if (plain && v.length <= 5) {
      const n = parseInt(plain[1], 10);
      if (n <= 12000) {
        const nn = clamp(n + dy * (4 + (i % 5)), 0, 200000);
        out.value = String(nn);
        out.trend = nn > n ? "up" : nn < n ? "down" : row.trend;
        out.delta = dy === 0 ? row.delta : `réf. ${year}`;
        return out;
      }
    }

    out.delta = dy === 0 ? row.delta : `${row.delta} · ${year}`;
    return out;
  });
}

export function getKpisForPolicyAndYear(policy, year) {
  if (policy.id === "pne") return buildPneKpis(year);
  const base = FAKE_KPIS_BY_POLICY[policy.id] ?? FAKE_KPIS_BY_MINISTRY_POLICY[policy.id];
  if (!base) return [];
  return applyYearToFakeKpis(base, year);
}

function hashPolicyString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const REGION_KEYS_BY_RANK = Object.keys(REGIONS).sort((a, b) => REGIONS[a].rank - REGIONS[b].rank);

/** Régions (clés REGIONS) pour lesquelles l’indicateur lié à la politique est disponible — sous-ensemble déterministe pour la démo. */
export function getRegionKeysForPolicyIndicator(policy) {
  if (!policy?.id) return [...REGION_KEYS_BY_RANK];
  const seed = hashPolicyString(`rgcov::${policy.id}`);
  const n = Math.min(REGION_KEYS_BY_RANK.length, Math.max(3, 4 + (seed % 6)));
  const picked = new Set();
  for (let i = 0; i < 200 && picked.size < n; i += 1) {
    picked.add(REGION_KEYS_BY_RANK[(seed + i * 11) % REGION_KEYS_BY_RANK.length]);
  }
  return REGION_KEYS_BY_RANK.filter((k) => picked.has(k));
}

/** Données « indicateur » au format page région, alignées sur la politique et la région choisies. */
export function buildRegionalIndicatorSeries(regionKey, policy, domain, year = DEFAULT_DASHBOARD_YEAR) {
  const r = REGIONS[regionKey];
  if (!r || !policy || !domain) return null;
  const y = Math.min(2025, Math.max(2020, year));
  const dy = y - DEFAULT_DASHBOARD_YEAR;
  const seed = hashPolicyString(`${policy.id}|${regionKey}|${y}`);
  const line = [0, 1, 2, 3, 4, 5].map((_, i) =>
    Math.max(0, Math.round(18 + (seed % 22) + i * 2.2 + ((seed >> (i % 6)) & 3) + dy * 1.1)),
  );
  const rVal = Math.min(98, 24 + (seed % 48) + dy * 2);
  const nVal = Math.min(98, 28 + ((seed >> 3) % 45) + dy);
  const basePct = 28 + (seed % 55) / 2 + dy * 0.35;
  return {
    label: policy.title,
    icon: domain.icon,
    domain: domain.label,
    val: `${basePct.toFixed(1)}%`,
    delta: `Données illustratives · ${r.name} · ${y}`,
    desc: `Vue régionale synthétique pour « ${policy.title} » (${r.name}), année de référence ${y}.`,
    chart1: line,
    chart2: { r: rVal, n: nVal },
    chart3: {
      labels: ["Bloc A", "Bloc B", "Autres"],
      data: [42, 33, 25].map((v, i) => Math.max(8, v + ((seed + i * 9) % 15) + dy)),
    },
    ctx: `<p>Région <strong>${r.name}</strong> — lecture liée à <strong>${policy.title}</strong> (${y}, démonstration).</p>`,
    referenceYear: y,
  };
}

function plainFromHtml(html) {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Découpe un bloc `ctx` HTML après un double saut de ligne avant « Objectif » (cartes Contexte / Objectifs). */
function splitCtxHtmlByObjectifSection(html) {
  if (!html || typeof html !== "string") return { contextHtml: "", objectiveHtml: "" };
  const re = /(<br\s*\/?>(?:\s|\u00a0)*){2}((?:L['’]|l['’])?objectif[\s\S]*)/i;
  const m = re.exec(html);
  if (m && m.index > 0) {
    return { contextHtml: html.slice(0, m.index).trim(), objectiveHtml: m[2].trim() };
  }
  return { contextHtml: html.trim(), objectiveHtml: "" };
}

/** Découpe un texte brut type PNE_CONTEXTE : partie narrative puis bloc Objectif (tronqué avant les instruments). */
function splitPolicyPlainContextAndObjective(text) {
  const raw = (text || "").replace(/\r\n/g, "\n");
  const mark = "\n\nObjectif\n";
  const i = raw.indexOf(mark);
  if (i === -1) {
    return { contextBody: raw.trim(), objectiveBody: "" };
  }
  let objectiveBody = raw.slice(i + mark.length).trim();
  const cut = objectiveBody.indexOf("\n\nPour atteindre ces ambitions");
  if (cut !== -1) objectiveBody = objectiveBody.slice(0, cut).trim();
  return { contextBody: raw.slice(0, i).trim(), objectiveBody };
}

function mapPoliciesFromDomainIndicators(domainKey) {
  const node = DOMAINS[domainKey];
  if (!node?.indicateurs) return [];
  return Object.entries(node.indicateurs).map(([indKey, ind]) => ({
    id: `${domainKey}__${indKey}`,
    title: ind.label,
    context: plainFromHtml(ind.desc) || ind.desc,
  }));
}

function contextToHtml(text) {
  if (!text) return "<p>Contenu indicatif.</p>";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\n/g, "<br/>");
}

function contextGridFromKpiRows(rows) {
  const pad = [...(rows || [])];
  while (pad.length < 4) {
    pad.push({ label: "Indicateur", value: "—", delta: "—" });
  }
  return pad.slice(0, 4).map((r) => ({
    label: r.label,
    value: r.value,
    sub: r.delta || "données illustratives",
  }));
}

function contextGridFromDomainsIndicator(ind) {
  return [
    { label: "Mesure principale", value: ind.kpi1, sub: "Dernière valeur consolidée" },
    { label: "Objectif de référence", value: ind.kpi2, sub: `Écart : ${ind.gap}` },
    { label: "Benchmark régional", value: ind.kpi3, sub: "Référence MENA / pairs" },
    { label: "Dynamique", value: ind.kpi4, sub: "Lecture tendancielle" },
  ];
}

function syntheticChartsForPolicy(policyId, year = DEFAULT_DASHBOARD_YEAR) {
  const seed = hashPolicyString(policyId);
  const dy = year - DEFAULT_DASHBOARD_YEAR;
  const labels = ["2015", "2016", "2017", "2018", "2019", "2020", "2021", "2022", "2023", "2024"];
  const base = 18 + (seed % 22);
  const data = labels.map((_, i) =>
    Math.max(
      0,
      Math.round(base + i * (1.6 + (seed % 5) * 0.1) + ((seed >> (i % 8)) & 3) + dy * 0.85 + (i % 2)),
    ),
  );
  const regions = ["Casa", "Rabat", "Tanger", "Fès", "Oriental", "Marrakech", "Souss", "Béni Mellal"];
  const barData = regions.map((_, i) => 12 + ((seed + i * 11) % 38) + Math.round(dy * 1.1));
  return {
    chart1: { labels, data, color: "#006C52" },
    chart2: { labels: regions, data: barData, color: "#008264" },
  };
}

function labelHash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function nudgeNumericSeries(data, dy, salt) {
  if (!Array.isArray(data)) return data;
  return data.map((v, i) => {
    if (typeof v !== "number" || Number.isNaN(v)) return v;
    const bump = dy * 2 + ((salt + i * 13) % 3);
    return Math.max(0, Math.round(v + bump));
  });
}

function tryGapFromPercentKpis(v1, v2) {
  const a = /^(\d+)%$/.exec(String(v1).trim());
  const b = /^(\d+)%$/.exec(String(v2).trim());
  if (!a || !b) return null;
  const diff = parseInt(b[1], 10) - parseInt(a[1], 10);
  if (diff === 0) return "0 pt";
  return diff > 0 ? `+${diff} pts` : `−${Math.abs(diff)} pts`;
}

/** Variante illustrative d’un indicateur domaine (DOMAINS) selon l’année affichée. */
function mapDomainIndicatorWithYear(ind, year) {
  const y = Math.min(2025, Math.max(2020, year));
  const dy = y - DEFAULT_DASHBOARD_YEAR;
  const salt = labelHash(`${ind.label}|${ind.kpi1}`);
  const rows = [
    { label: "k1", value: ind.kpi1, delta: "ref", trend: "flat", icon: "x" },
    { label: "k2", value: ind.kpi2, delta: "ref", trend: "flat", icon: "x" },
    { label: "k3", value: ind.kpi3, delta: "ref", trend: "flat", icon: "x" },
    { label: "k4", value: ind.kpi4, delta: "ref", trend: "flat", icon: "x" },
  ];
  const adj = applyYearToFakeKpis(rows, y);
  const gap = tryGapFromPercentKpis(adj[0].value, adj[1].value) ?? (dy === 0 ? ind.gap : `${ind.gap} · ${y}`);

  let chart1 = ind.chart1;
  if (chart1?.data) {
    chart1 = { ...chart1, data: nudgeNumericSeries(chart1.data, dy, salt) };
  }
  let chart2 = ind.chart2;
  if (chart2?.data) {
    chart2 = { ...chart2, data: nudgeNumericSeries(chart2.data, dy, salt + 17) };
  }

  return {
    ...ind,
    kpi1: adj[0].value,
    kpi2: adj[1].value,
    kpi3: adj[2].value,
    kpi4: adj[3].value,
    gap,
    chart1,
    chart2,
    kpiSub1: dy === 0 ? ind.kpiSub1 : adj[0].delta,
    kpiSub2: dy === 0 ? ind.kpiSub2 : adj[1].delta,
    kpiSub3: dy === 0 ? ind.kpiSub3 : adj[2].delta,
    kpiSub4: dy === 0 ? ind.kpiSub4 : adj[3].delta,
    referenceYear: y,
  };
}

function buildSyntheticPolicyIndicator(domain, policy, year = DEFAULT_DASHBOARD_YEAR) {
  const y = Math.min(2025, Math.max(2020, year));
  const rows = getKpisForPolicyAndYear(policy, y);
  const charts = syntheticChartsForPolicy(policy.id, y);
  const v = (i) => rows[i]?.value ?? "—";
  const { contextBody, objectiveBody } = splitPolicyPlainContextAndObjective(policy.context);
  const fallbackObjective = `Objectifs et jalons : ${rows[0]?.label} (${rows[0]?.value}, ${rows[0]?.delta || "—"}) ; ${rows[1]?.label} (${rows[1]?.value}). Vue illustrative.`;
  const scopePhrase =
    domain.dashboardScope === "ministry"
      ? `pour le portefeuille du ministère ${domain.label}`
      : `dans le domaine ${domain.label}`;
  return {
    label: policy.title,
    icon: domain.icon,
    domain: domain.label,
    desc: `Vue synthétique (données de démonstration, année ${y}) pour « ${policy.title} » ${scopePhrase}. Les graphiques et tableaux sont générés à titre illustratif.`,
    kpi1: v(0),
    kpi2: v(1),
    gap: rows[0]?.delta ?? "—",
    kpi3: v(2),
    kpi4: v(3),
    kpiSub1: rows[0]?.delta ?? "Référence consolidée",
    kpiSub2: rows[1]?.delta ?? "",
    kpiSub3: rows[2]?.delta ?? "Benchmark régional",
    kpiSub4: rows[3]?.delta ?? "Progression soutenue",
    badgeStatus: "Données illustratives",
    badgeSource: "Prototype observatoire",
    ctx: contextToHtml(contextBody || policy.context || ""),
    objectiveCtx: objectiveBody ? contextToHtml(objectiveBody) : contextToHtml(fallbackObjective),
    contextGrid: contextGridFromKpiRows(rows),
    analysisCards: contextGridFromKpiRows(rows),
    referenceYear: y,
    ...charts,
  };
}

/**
 * Objet « indicateur » au format panneau d’analyse (KPI, graphiques, contexte)
 * pour affichage dans le tableau de bord « Politiques publiques » (/politiques/domaines).
 */
export function getPolicyIndicatorDetail(domain, policy, year = DEFAULT_DASHBOARD_YEAR) {
  if (!domain || !policy) return null;
  const y = Math.min(2025, Math.max(2020, year));
  const parts = policy.id.split("__");
  if (parts.length === 2) {
    const [dk, ik] = parts;
    const ind = DOMAINS[dk]?.indicateurs?.[ik];
    if (ind) {
      const tuned = mapDomainIndicatorWithYear(ind, y);
      const spl = splitCtxHtmlByObjectifSection(tuned.ctx);
      const grid = contextGridFromDomainsIndicator(tuned);
      const objectiveCtx = spl.objectiveHtml
        ? spl.objectiveHtml
        : contextToHtml(
            `Objectifs : cible ${tuned.kpi2} (écart ${tuned.gap}), référence ${tuned.kpi3}, tendance ${tuned.kpi4}.`,
          );
      return {
        ...tuned,
        domain: domain.label,
        ctx: spl.contextHtml || tuned.ctx,
        objectiveCtx,
        contextGrid: grid,
        analysisCards: grid,
        referenceYear: y,
        kpiSub1: `Lecture ${y} · série nationale`,
        kpiSub3: `Comparaison régionale MENA · ${y}`,
        kpiSub4: `Progression sur 5 ans · ref. ${y}`,
      };
    }
  }
  return buildSyntheticPolicyIndicator(domain, policy, y);
}

const fakeContext = (title) =>
  `Contenu indicatif pour « ${title} ». Les indicateurs et analyses détaillées seront intégrées lorsque les données officielles seront disponibles. Les visuels (matrice, risques, cartographie) sont partagés avec le tableau de bord de référence en attendant des supports dédiés.`;

export const DOMAIN_TREE = [
  {
    key: "gouvernance",
    label: "Gouvernance",
    icon: "account_balance",
    policies: mapPoliciesFromDomainIndicators("gouvernance"),
  },
  {
    key: "economie",
    label: "Économie",
    icon: "trending_up",
    policies: mapPoliciesFromDomainIndicators("economie"),
  },
  {
    key: "social",
    label: "Social",
    icon: "groups",
    policies: mapPoliciesFromDomainIndicators("social"),
  },
  {
    key: "technologie",
    label: "Technologie",
    icon: "hub",
    policies: mapPoliciesFromDomainIndicators("technologie"),
  },
  {
    key: "environnement",
    label: "Environnement",
    icon: "forest",
    policies: [
      {
        id: "pne",
        title: "Plan National de l'Eau",
        context: PNE_CONTEXTE,
      },
      { id: "climat", title: "Plan Climat National", context: fakeContext("Plan Climat National") },
      { id: "eee", title: "Stratégie d'Efficacité Énergétique", context: fakeContext("Stratégie d'Efficacité Énergétique") },
      { id: "bas-carbone", title: "Stratégie Bas Carbone", context: fakeContext("Stratégie Bas Carbone") },
      { id: "portuaire", title: "Stratégie Portuaire Nationale", context: fakeContext("Stratégie Portuaire Nationale") },
      { id: "green", title: "Stratégie Génération Green", context: fakeContext("Stratégie Génération Green") },
    ],
  },
];
