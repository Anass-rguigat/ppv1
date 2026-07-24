/**
 * Catalogue Material Symbols Outlined — toutes les icônes (fichier généré).
 * Régénération : node scripts/generate-material-icons-catalog.js
 */

const CATALOG_URL = "/material-icons-fr.json";
const CACHE_KEY = "pp-material-icons-catalog-v1";

let catalogPromise = null;
let catalogCache = null;

/** Libellés français manuels (prioritaires sur la traduction auto). */
const LABEL_FR_OVERRIDES = {
  water_drop: "Goutte d'eau",
  account_balance: "Finances publiques",
  trending_up: "Tendance à la hausse",
  trending_down: "Tendance à la baisse",
  health_and_safety: "Santé et sécurité",
  track_changes: "Suivi des objectifs",
  energy_savings_leaf: "Énergie durable",
  local_hospital: "Hôpital",
  location_city: "Ville",
  location_on: "Localisation",
  public: "Public / national",
  insights: "Indicateur / analyse",
  data_usage: "Utilisation des données",
  work_off: "Chômage",
  leak_add: "Fuite / pertes réseau",
  forest: "Forêt / environnement",
  water: "Eau",
  waves: "Vagues / hydraulique",
  plumbing: "Canalisation / AEP",
  construction: "Construction / chantier",
  payments: "Paiements / budget",
  percent: "Pourcentage",
  school: "Éducation / école",
  groups: "Population / groupes",
  map: "Carte",
  hub: "Stratégies / réseau",
  description: "Document / contexte",
  folder: "Dossier / domaine",
  policy: "Politique publique",
  dashboard: "Tableau de bord",
  travel_explore: "Explorer",
  analytics: "Analyser",
  task_alt: "Décider",
};

/** Anciens identifiants CMS (non Material) → icône Material valide. */
export const LEGACY_ICON_ALIASES = {
  explorer: "travel_explore",
  analyser: "analytics",
  decider: "task_alt",
};

export function resolveMaterialIconId(value, defaultIcon = "insights") {
  const raw = String(value || "").trim();
  if (!raw) return defaultIcon;
  return LEGACY_ICON_ALIASES[raw] || raw;
}

export function isKnownMaterialIconId(iconId, catalog = catalogCache) {
  const id = resolveMaterialIconId(iconId);
  if (!id) return false;
  if (LABEL_FR_OVERRIDES[id]) return true;
  return Boolean(catalog?.some((item) => item.id === id));
}

/** Chargement unique du catalogue complet (~4000+ icônes). */
export function loadMaterialIconCatalog() {
  if (catalogCache) return Promise.resolve(catalogCache);
  if (catalogPromise) return catalogPromise;

  catalogPromise = (async () => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed?.icons) && parsed.icons.length > 100) {
          catalogCache = parsed.icons;
          return catalogCache;
        }
      }
    } catch {
      /* ignore */
    }

    const res = await fetch(CATALOG_URL);
    if (!res.ok) throw new Error(`Catalogue icônes indisponible (${res.status})`);
    const data = await res.json();
    const icons = (data.icons || []).map((item) => ({
      id: item.id,
      labelFr: LABEL_FR_OVERRIDES[item.id] || item.labelFr || item.id,
    }));
    catalogCache = icons;
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify({ icons }));
    } catch {
      /* quota */
    }
    return icons;
  })().catch((err) => {
    catalogPromise = null;
    throw err;
  });

  return catalogPromise;
}

export function getMaterialIconCatalogSync() {
  return catalogCache;
}

export function getMaterialIconLabelFr(iconId, catalog = catalogCache) {
  if (!iconId) return "";
  const id = String(iconId).trim();
  if (LABEL_FR_OVERRIDES[id]) return LABEL_FR_OVERRIDES[id];
  const found = catalog?.find((item) => item.id === id);
  if (found?.labelFr) return found.labelFr;
  return `Icône « ${id} »`;
}

export function filterMaterialIcons(query, catalog = catalogCache) {
  const list = catalog || [];
  const q = (query || "").trim().toLowerCase();
  if (!q) return list;
  return list.filter(
    (item) =>
      item.id.toLowerCase().includes(q) ||
      (item.labelFr && item.labelFr.toLowerCase().includes(q)),
  );
}

/** @deprecated utiliser loadMaterialIconCatalog — conservé pour imports existants */
export const MATERIAL_ICON_CATALOG = [];
