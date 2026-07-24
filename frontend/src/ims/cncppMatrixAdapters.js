/**
 * Adaptateurs CNCPP → formats d’affichage portail (outils publics).
 * Interdépendances : mêmes attributs que le CMS Observatoire
 * (label, department, linkType, description) + lecture legacy.
 */

function norm(s) {
  return String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const VALID_LINK_TYPES = new Set(["synergie", "complementarite", "neutralite", "chevauchement"]);

/** Nature du lien CNCPP / CMS → slug portail. */
export function cncppNatureLienToLinkType(natureLien) {
  const s = norm(natureLien);
  if (!s) return "neutralite";
  if (VALID_LINK_TYPES.has(s)) return s;
  if (s.includes("chevauchement")) return "chevauchement";
  if (s.includes("neutral")) return "neutralite";
  if (s.includes("synergie") && s.includes("complement")) return "synergie";
  if (s.includes("complement")) return "complementarite";
  if (s.includes("synergie")) return "synergie";
  return "neutralite";
}

export function cncppEntryLabel(e) {
  return String(e?.label ?? e?.nomPolitiqueExistante ?? "").trim();
}

export function cncppEntryDepartment(e) {
  return String(e?.department ?? e?.departementMinisteriel ?? "").trim();
}

export function cncppEntryLinkType(e) {
  return cncppNatureLienToLinkType(e?.linkType ?? e?.link_type ?? e?.natureLien);
}

export function cncppEntryDescription(e) {
  const d = e?.description ?? e?.descriptionInterdependance ?? e?.descriptionLien;
  return String(d ?? "").trim();
}

export function cncppEntriesToInterdependanceRows(entries) {
  const list = Array.isArray(entries) ? entries : [];
  return list
    .map((e, i) => {
      const label = cncppEntryLabel(e);
      if (!label) return null;
      const linkType = cncppEntryLinkType(e);
      return {
        id: e?.id ?? `cncpp-int-${i}`,
        label,
        department: cncppEntryDepartment(e),
        linkType,
        description: cncppEntryDescription(e),
        natureLienLabel: String(e?.natureLien ?? e?.linkType ?? "").trim(),
      };
    })
    .filter(Boolean);
}

/** Implication CNCPP → anneau 1–4 (Cocréer → Informer). */
export function cncppImplicationToRing(implication) {
  const s = norm(implication);
  if (!s) return 0;
  if (/^[1-4]$/.test(s)) return Number(s);
  if (s.includes("cocreer")) return 1;
  if (s.includes("concerter")) return 2;
  if (s.includes("consulter")) return 3;
  if (s.includes("informer")) return 4;
  return 0;
}

export function cncppRiskLevelToIndex(raw) {
  const s = norm(raw);
  if (!s) return 0;
  if (/^[1-4]$/.test(s)) return Number(s);
  if (s.includes("tres probable") || s.includes("quasi certain")) return 4;
  if (s.includes("peu probable")) return 2;
  if (s.includes("improbable") || s.includes("rare")) return 1;
  if (s === "probable" || (s.includes("probable") && !s.includes("tres") && !s.includes("peu"))) return 3;
  if (s.includes("faible")) return 1;
  if (s.includes("modere")) return 2;
  if (s.includes("substantiel")) return 3;
  if (s.includes("eleve")) return 4;
  return 0;
}

/** Payload parties prenantes aligné portail (CMS + legacy). */
export function normalizeCncppPartyForPersist(p) {
  const nom = String(p?.nom ?? p?.actorCode ?? "").trim();
  const implication = String(p?.implication ?? "").trim();
  const contributions = String(p?.contributions ?? p?.description ?? "").trim();
  const ringLevel = Number(p?.ringLevel) || cncppImplicationToRing(implication) || undefined;
  return {
    id: p?.id,
    nom,
    categorie: String(p?.categorie ?? "").trim(),
    contributions,
    criticite: String(p?.criticite ?? "").trim(),
    implication,
    // Attributs portail / CMS
    actorCode: nom,
    ringLevel: ringLevel || null,
    description: contributions,
  };
}

/** Payload risques aligné portail (CMS + legacy). */
export function normalizeCncppRiskForPersist(r) {
  const categorie = String(r?.categorie ?? r?.title ?? "").trim();
  const coteImpact = String(r?.coteImpact ?? "").trim();
  const probabilite = String(r?.probabilite ?? "").trim();
  const descriptionPolitique = String(r?.descriptionPolitique ?? r?.description ?? "").trim();
  const impact =
    Number(r?.impact) || cncppRiskLevelToIndex(coteImpact) || cncppRiskLevelToIndex(r?.impact) || null;
  const probability =
    Number(r?.probability) ||
    cncppRiskLevelToIndex(probabilite) ||
    cncppRiskLevelToIndex(r?.probability) ||
    null;
  const templateKey = cncppRiskTemplateKey(categorie) || cncppRiskTemplateKey(r?.templateKey);
  return {
    id: r?.id,
    categorie,
    coteImpact,
    probabilite,
    descriptionPolitique,
    // Attributs portail / CMS
    title: categorie,
    impact,
    probability,
    description: descriptionPolitique,
    templateKey: templateKey || undefined,
  };
}

/**
 * @returns {{ policyTitle: string, primarie: string[], secondaire: string[], tertiaire: string[], outer: string[], actorDescriptions: Record<string, string> } | null}
 */
export function cncppPartiesToStakeholderPreview(payload, policyTitle) {
  const parties = Array.isArray(payload?.parties) ? payload.parties : [];
  const rings = { 1: [], 2: [], 3: [], 4: [] };
  const actorDescriptions = {};
  let any = false;
  for (const p of parties) {
    const nom = String(p?.nom ?? p?.actorCode ?? "").trim();
    if (!nom) continue;
    const r = Number(p?.ringLevel) || cncppImplicationToRing(p?.implication);
    if (!r) continue;
    any = true;
    rings[r].push(nom);
    const desc = String(p?.description ?? p?.contributions ?? "").trim();
    if (desc) actorDescriptions[nom] = desc;
  }
  if (!any) return null;
  return {
    policyTitle: String(policyTitle || "Politique publique").trim() || "Politique publique",
    primarie: rings[1],
    secondaire: rings[2],
    tertiaire: rings[3],
    outer: rings[4],
    actorDescriptions,
  };
}

/** Les 8 catégories standards (portail / CMS). */
export const CNCPP_RISK_TITLE_TEMPLATES = [
  { id: "1", title: "Politique et gouvernance" },
  { id: "2", title: "Macro-économique" },
  { id: "3", title: "Capacité institutionnelle de mise en œuvre et de durabilité" },
  { id: "4", title: "Conception technique" },
  { id: "5", title: "Parties prenantes" },
  { id: "6", title: "Gestion budgétaire" },
  { id: "7", title: "Environnement et social" },
  { id: "8", title: "Autres politiques et stratégies politiques ministérielles" },
];

export function cncppRiskTemplateKey(titleOrCategory) {
  const raw = String(titleOrCategory ?? "").trim();
  if (!raw) return null;
  if (/^[1-8]$/.test(raw)) return raw;
  let n = norm(raw);
  if (n === "macroeconomique") n = "macro-economique";
  if (n === "budgetaire") n = "gestion budgetaire";
  if (n === "autres politiques et fonctionnement ministeriel") {
    n = "autres politiques et strategies politiques ministerielles";
  }
  for (const t of CNCPP_RISK_TITLE_TEMPLATES) {
    if (norm(t.title) === n) return t.id;
  }
  return null;
}

/**
 * @returns {{ risks: Array<{ id: string, title: string, impact: number, probability: number, description: string, templateKey?: string }> } | null}
 */
export function cncppRisquesToMatrixPreview(payload) {
  const rows = Array.isArray(payload?.risques) ? payload.risques : [];
  const risks = [];
  rows.forEach((r, i) => {
    const impact =
      Number(r?.impact) || cncppRiskLevelToIndex(r?.coteImpact) || cncppRiskLevelToIndex(r?.impact);
    const probability =
      Number(r?.probability) ||
      cncppRiskLevelToIndex(r?.probabilite) ||
      cncppRiskLevelToIndex(r?.probability);
    const title = String(r?.title ?? r?.categorie ?? "").trim() || `Risque ${i + 1}`;
    if (!impact || !probability) return;
    const description = String(r?.description ?? r?.descriptionPolitique ?? "").trim();
    const templateKey =
      cncppRiskTemplateKey(r?.templateKey) ||
      cncppRiskTemplateKey(title) ||
      null;
    risks.push({
      id: templateKey || String(r?.id ?? `cncpp-rsk-${i}`),
      templateKey: templateKey || undefined,
      title,
      impact,
      probability,
      description,
      descriptionParagraphs: description ? [description] : [],
    });
  });
  if (!risks.length) return null;
  return { risks };
}

/** Les 8 lignes du tableau récapitulatif (contenu portail), enrichies si documentées. */
export function cncppRisquesToTableRows(payload) {
  const matrixRisks = cncppRisquesToMatrixPreview(payload)?.risks || [];
  const byKey = new Map();
  for (const r of matrixRisks) {
    const key = String(r.templateKey || r.id);
    byKey.set(key, r);
  }
  const rows = Array.isArray(payload?.risques) ? payload.risques : [];
  for (const r of rows) {
    const title = String(r?.title ?? r?.categorie ?? "").trim();
    const key = cncppRiskTemplateKey(r?.templateKey) || cncppRiskTemplateKey(title);
    if (!key || byKey.has(key)) continue;
    const description = String(r?.description ?? r?.descriptionPolitique ?? "").trim();
    byKey.set(key, {
      id: key,
      templateKey: key,
      title: title || CNCPP_RISK_TITLE_TEMPLATES.find((t) => t.id === key)?.title || key,
      impact:
        Number(r?.impact) ||
        cncppRiskLevelToIndex(r?.coteImpact) ||
        cncppRiskLevelToIndex(r?.impact) ||
        null,
      probability:
        Number(r?.probability) ||
        cncppRiskLevelToIndex(r?.probabilite) ||
        cncppRiskLevelToIndex(r?.probability) ||
        null,
      description,
      descriptionParagraphs: description ? [description] : [],
    });
  }
  return CNCPP_RISK_TITLE_TEMPLATES.map((t) => {
    const documented = byKey.get(t.id);
    return {
      id: t.id,
      templateKey: t.id,
      title: documented?.title || t.title,
      impact: documented?.impact || null,
      probability: documented?.probability || null,
      description: documented?.description || "",
      descriptionParagraphs: documented?.descriptionParagraphs || [],
    };
  });
}
