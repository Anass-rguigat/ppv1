import { DOMAIN_TREE } from "../../../../../data/domainDashboardData";

export const INTITULE_POLITIQUE_AUTRE = "__autre__";

export function emptyPolicyMeta() {
  return {
    intituleSelection: "",
    intitulePolitique: "",
    intituleAutre: "",
    ministerePorteur: "",
    /** ObsDomain.id — source de vérité pour le domaine d'action */
    domainId: "",
    domainePolitique: "",
    domaineAutreTexte: "",
    /** @deprecated Ancienne saisie unique ; préférer horizonTemporelDebut / Fin */
    horizonTemporel: "",
    horizonTemporelDebut: "",
    horizonTemporelFin: "",
  };
}

function formatIsoDateFr(iso) {
  if (!iso) return "";
  const d = new Date(`${iso}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

/** Affichage lisible de la plage « du … au … » (PDF, fiches détail). */
export function formatPolicyHorizonRange(meta) {
  if (!meta || typeof meta !== "object") return "";
  const d1 = String(meta.horizonTemporelDebut ?? "").trim();
  const d2 = String(meta.horizonTemporelFin ?? "").trim();
  const legacy = String(meta.horizonTemporel ?? "").trim();
  const a = formatIsoDateFr(d1);
  const b = formatIsoDateFr(d2);
  if (d1 && d2) return `Du ${a} au ${b}`;
  if (d1) return `À partir du ${a}`;
  if (d2) return `Jusqu'au ${b}`;
  if (legacy) return formatIsoDateFr(legacy) || legacy;
  return "";
}

/** Titres des politiques publiques référencées dans le référentiel (domaines). */
export function getExistingPolicyTitles() {
  const titles = new Set();
  for (const domain of DOMAIN_TREE) {
    for (const policy of domain.policies ?? []) {
      const t = String(policy.title ?? "").trim();
      if (t) titles.add(t);
    }
  }
  return [...titles].sort((a, b) => a.localeCompare(b, "fr"));
}

export function resolveIntitulePolitique(meta) {
  if (!meta) return "";
  if (meta.intituleSelection === INTITULE_POLITIQUE_AUTRE) {
    return String(meta.intituleAutre ?? meta.intitulePolitique ?? "").trim();
  }
  return String(meta.intituleSelection || meta.intitulePolitique || "").trim();
}

/** Réconcilie les anciennes saisies (intitulé texte seul) avec le sélecteur référentiel. */
export function normalizePolicyMeta(raw) {
  const base = { ...emptyPolicyMeta(), ...(raw && typeof raw === "object" ? raw : {}) };
  const legacyH = String(base.horizonTemporel ?? "").trim();
  if (legacyH && !String(base.horizonTemporelDebut ?? "").trim()) {
    base.horizonTemporelDebut = legacyH;
  }

  const rawDomainId = base.domainId ?? base.domain_id ?? "";
  base.domainId =
    rawDomainId === null || rawDomainId === undefined || rawDomainId === ""
      ? ""
      : String(rawDomainId);

  if (base.intituleSelection) return base;

  const title = String(base.intitulePolitique ?? "").trim();
  if (!title) return base;

  const existing = getExistingPolicyTitles();
  if (existing.includes(title)) {
    return { ...base, intituleSelection: title, intitulePolitique: title };
  }

  return {
    ...base,
    intituleSelection: INTITULE_POLITIQUE_AUTRE,
    intituleAutre: title,
    intitulePolitique: title,
  };
}

export function emptyProblematiquesContenu() {
  return {
    enonceProbleme: "",
    enonceJustification: "",
    enonceCauses: "",
    interventionsDeja: "",
    interventionsLesquelles: "",
    interventionsInsuffisances: "",
    consequencesImpacts: "",
    consequencesImportanceAgir: "",
    consequencesUrgence: "",
    objectifPrincipalPolitique: "",
    objectifsSpecifiques: "",
    resultatsAttendus: "",
  };
}

export const MINISTERES_MAROC = [
  "Ministère de l'Intérieur",
  "Ministère des Affaires étrangères, de la coopération africaine et des Marocains résidant à l'étranger",
  "Ministère de la Justice",
  "Ministère des Habous et des Affaires islamiques",
  "Ministère de l'Economie et des Finances",
  "Ministère de l'Equipement et de l'Eau",
  "Ministère de l'Education nationale, du Préscolaire et des Sports",
  "Ministère de la Santé et de la Protection sociale",
  "Ministère de l'Aménagement du territoire national, de l'Urbanisme, de l'Habitat et de la Politique de la ville",
  "Ministère de l'Agriculture, de la Pêche maritime, du Développement rural et des Eaux et Forêts",
  "Ministère de l'Inclusion économique, de la Petite entreprise, de l'Emploi et des Compétences",
  "Ministère de l'Industrie et du Commerce",
  "Ministère du Tourisme, de l'Artisanat et de l'Economie sociale et solidaire",
  "Ministère de l'Enseignement supérieur, de la recherche scientifique et de l'innovation",
  "Ministère de la Transition énergétique et du Développement durable",
  "Ministère du Transport et de la Logistique",
  "Ministère de la Jeunesse, de la Culture et de la Communication",
  "Ministère de la Solidarité, de l'Insertion sociale et de la Famille",
  "Ministère délégué auprès du chef du gouvernement chargé de l'Investissement, de la Convergence et de l'évaluation des Politiques publiques",
  "Ministère délégué auprès du chef du gouvernement chargé des Relations avec le parlement",
  "Ministère délégué auprès du chef du gouvernement chargé de la Transition numérique et de la Réforme administrative",
];

export const DOMAINES_POLITIQUE = [
  { value: "", label: "Sélectionner un domaine..." },
  { value: "Gouvernance", label: "Gouvernance" },
  { value: "Social", label: "Social" },
  { value: "Economie", label: "Economie" },
  { value: "Environnement", label: "Environnement" },
  { value: "Technologie", label: "Technologie" },
  { value: "Autre", label: "Autre (texte)" },
];
