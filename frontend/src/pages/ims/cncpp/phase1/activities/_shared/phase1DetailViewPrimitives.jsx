import React from "react";
import { DOMAINES_POLITIQUE, emptyPolicyMeta, normalizePolicyMeta, resolveIntitulePolitique } from "../policyMetaConstants";

/**
 * Métadonnées d’affichage : uniquement depuis la politique publique liée (`politique.policyMeta`).
 * Ne plus fusionner `payload.policyMeta` (données supprimées des payloads côté API / migration).
 */
export function mergePolicyMeta(payload, politique) {
  const pol = politique !== undefined && politique !== null ? politique : payload?.politique;
  const fromPolitique =
    pol?.policyMeta && typeof pol.policyMeta === "object" ? pol.policyMeta : {};
  return normalizePolicyMeta({
    ...emptyPolicyMeta(),
    ...fromPolitique,
  });
}

/** Payload enrichi pour les vues détail / PDF (policyMeta dérivé de `politique` uniquement). */
export function phase1DetailDisplayPayload(detail) {
  const raw =
    detail?.payload && typeof detail.payload === "object" ? { ...detail.payload } : {};
  delete raw.policyMeta;
  const pol = detail?.politique;
  const pm = mergePolicyMeta({ politique: pol }, pol);
  return { ...raw, policyMeta: pm, politique: pol ?? undefined };
}

/** Titre page détail / entête (politique liée uniquement). */
export function phase1PolicyDisplayTitle(detail) {
  const pol = detail?.politique;
  if (pol && typeof pol === "object") {
    const t = String(pol.title ?? "").trim();
    if (t) return t;
    const pmRaw = pol.policyMeta;
    if (pmRaw && typeof pmRaw === "object") {
      const pm = normalizePolicyMeta(pmRaw);
      const t2 = String(resolveIntitulePolitique(pm) || pm.intitulePolitique || "").trim();
      if (t2) return t2;
    }
  }
  return "";
}

export function domainLabel(pm) {
  if (!pm || typeof pm !== "object") return "—";
  const sel = String(pm.domainePolitique ?? "").trim();
  if (sel) {
    const opt = DOMAINES_POLITIQUE.find((d) => d.value === sel);
    const base = opt?.label || sel || "";
    if (sel === "Autre" && String(pm.domaineAutreTexte || "").trim()) {
      return `${base} — ${pm.domaineAutreTexte.trim()}`;
    }
    return base || "—";
  }
  return "—";
}

/** Domaine pour une ligne autonome (ex. entrée interdépendance avec domainePolitique + domaineAutreTexte). */
export function domainLabelFromRow(row) {
  if (!row || typeof row !== "object") return "—";
  const opt = DOMAINES_POLITIQUE.find((d) => d.value === row.domainePolitique);
  const base = opt?.label || row.domainePolitique || "";
  if (row.domainePolitique === "Autre" && String(row.domaineAutreTexte || "").trim()) {
    return `${base} — ${String(row.domaineAutreTexte).trim()}`;
  }
  return base || "—";
}

export function P1DetailValue({ text }) {
  const t = String(text ?? "").trim();
  if (!t) {
    return <span className="p1-dv-empty">Non renseigné</span>;
  }
  return <p className="p1-dv-text">{t}</p>;
}

/**
 * @param {{ theme: 'risques'|'parties-prenantes'|'interdependances', children: React.ReactNode }} props
 */
export function P1DetailRoot({ theme, children }) {
  return (
    <div className={`p1-dv-root p1-dv-theme-${theme}`}>
      <style>{P1_DV_CSS}</style>
      {children}
    </div>
  );
}

const P1_DV_CSS = `
  .p1-dv-root {
    font-family: 'Inter', system-ui, sans-serif;
    color: #0f172a;
    margin-bottom: 8px;
  }

  .p1-dv-theme-risques {
    --p1-dv-badge-fg: #991b1b;
    --p1-dv-badge-border: #fecaca;
    --p1-dv-badge-bg: rgba(255,255,255,0.9);
    --p1-dv-title: #7f1d1d;
    --p1-dv-hero-bg: linear-gradient(135deg, #fef2f2 0%, #fff7ed 48%, #f8fafc 100%);
    --p1-dv-hero-border: #fecdd3;
    --p1-dv-accent-bar: linear-gradient(180deg, #ef4444, #b91c1c);
    --p1-dv-section-title: #7f1d1d;
    --p1-dv-progress-strong: #b91c1c;
  }

  .p1-dv-theme-parties-prenantes {
    --p1-dv-badge-fg: #1d4ed8;
    --p1-dv-badge-border: #bfdbfe;
    --p1-dv-badge-bg: rgba(255,255,255,0.92);
    --p1-dv-title: #1e3a8a;
    --p1-dv-hero-bg: linear-gradient(135deg, #eff6ff 0%, #eef2ff 50%, #f8fafc 100%);
    --p1-dv-hero-border: #93c5fd;
    --p1-dv-accent-bar: linear-gradient(180deg, #3b82f6, #1d4ed8);
    --p1-dv-section-title: #1e3a8a;
    --p1-dv-progress-strong: #2563eb;
  }

  .p1-dv-theme-interdependances {
    --p1-dv-badge-fg: #6d28d9;
    --p1-dv-badge-border: #ddd6fe;
    --p1-dv-badge-bg: rgba(255,255,255,0.92);
    --p1-dv-title: #5b21b6;
    --p1-dv-hero-bg: linear-gradient(135deg, #f5f3ff 0%, #ede9fe 45%, #f8fafc 100%);
    --p1-dv-hero-border: #c4b5fd;
    --p1-dv-accent-bar: linear-gradient(180deg, #8b5cf6, #6d28d9);
    --p1-dv-section-title: #5b21b6;
    --p1-dv-progress-strong: #7c3aed;
  }

  .p1-dv-hero {
    background: var(--p1-dv-hero-bg);
    border: 1px solid var(--p1-dv-hero-border);
    border-radius: 20px;
    padding: 28px 32px;
    margin-bottom: 24px;
    box-shadow: 0 10px 40px rgba(15, 23, 42, 0.06);
  }

  .p1-dv-hero-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--p1-dv-badge-fg);
    background: var(--p1-dv-badge-bg);
    border: 1px solid var(--p1-dv-badge-border);
    padding: 6px 12px;
    border-radius: 999px;
  }

  .p1-dv-hero h2 {
    margin: 12px 0 8px 0;
    font-size: clamp(1.25rem, 2.5vw, 1.6rem);
    font-weight: 800;
    color: var(--p1-dv-title);
    line-height: 1.25;
    max-width: 920px;
  }

  .p1-dv-hero-sub {
    margin: 0;
    font-size: 14px;
    color: #475569;
    line-height: 1.55;
    max-width: 800px;
  }

  .p1-dv-meta-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 14px;
    margin-top: 22px;
  }

  .p1-dv-meta-card {
    background: rgba(255,255,255,0.92);
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 14px 16px;
    min-width: 0;
  }

  .p1-dv-meta-card dt {
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #64748b;
    margin: 0 0 6px 0;
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .p1-dv-meta-card dd {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: #0f172a;
    line-height: 1.45;
  }

  .p1-dv-summary-strip {
    font-size: 13px;
    font-weight: 600;
    color: #475569;
    padding: 12px 16px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    margin-bottom: 20px;
  }

  .p1-dv-summary-strip strong {
    color: var(--p1-dv-progress-strong, #0f766e);
    font-weight: 800;
  }

  .p1-dv-section {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    margin-bottom: 16px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
  }

  .p1-dv-section-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 20px;
    background: linear-gradient(90deg, #f8fafc 0%, #fff 100%);
    border-bottom: 1px solid #f1f5f9;
  }

  .p1-dv-section-accent {
    width: 4px;
    height: 28px;
    border-radius: 4px;
    background: var(--p1-dv-accent-bar);
    flex-shrink: 0;
  }

  .p1-dv-section-head h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 800;
    color: var(--p1-dv-section-title);
    letter-spacing: -0.02em;
  }

  .p1-dv-section-body {
    padding: 8px 20px 20px;
  }

  .p1-dv-row {
    padding: 16px 0;
    border-bottom: 1px solid #f1f5f9;
  }

  .p1-dv-row:last-child {
    border-bottom: none;
    padding-bottom: 4px;
  }

  .p1-dv-q {
    font-size: 12px;
    font-weight: 600;
    color: #64748b;
    line-height: 1.5;
    margin: 0 0 8px 0;
  }

  .p1-dv-text {
    margin: 0;
    font-size: 14px;
    color: #1e293b;
    line-height: 1.65;
    white-space: pre-wrap;
  }

  .p1-dv-empty {
    font-size: 13px;
    font-style: italic;
    color: #94a3b8;
  }

  .p1-edit-banner {
    margin: 0 0 18px 0;
    padding: 12px 16px;
    border-radius: 12px;
    border: 1px solid #fde68a;
    background: linear-gradient(90deg, #fffbeb 0%, #fff 100%);
    font-size: 13px;
    font-weight: 600;
    color: #92400e;
    line-height: 1.5;
  }
`;
