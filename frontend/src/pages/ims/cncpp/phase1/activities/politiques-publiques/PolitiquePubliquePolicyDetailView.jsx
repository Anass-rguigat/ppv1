import React, { useMemo } from "react";
import { Building2, CalendarRange, Globe, Layers } from "lucide-react";
import { domainLabel } from "../_shared/phase1DetailViewPrimitives";
import { formatPolicyHorizonRange, normalizePolicyMeta, resolveIntitulePolitique } from "../policyMetaConstants";

const PP_POLICY_VIEW_CSS = `
  .pp-policy-view {
    font-family: "Inter", system-ui, sans-serif;
    color: #0f172a;
  }

  .pp-policy-view-head {
    display: flex;
    align-items: center;
    gap: 18px;
    padding-bottom: 20px;
    border-bottom: 1px solid #e2e8f0;
  }

  .pp-policy-view-icon {
    width: 52px;
    height: 52px;
    flex-shrink: 0;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #15803d;
    background: linear-gradient(145deg, #ecfdf5 0%, #f0fdf4 100%);
    border: 1px solid #bbf7d0;
  }

  .pp-policy-view-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
    padding: 4px 11px;
    border-radius: 999px;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #15803d;
    background: #f0fdf4;
    border: 1px solid #bbf7d0;
  }

  .pp-policy-view-title {
    margin: 0 0 6px;
    font-size: clamp(1.15rem, 2.2vw, 1.5rem);
    font-weight: 800;
    color: #064e3b;
    line-height: 1.25;
    letter-spacing: -0.02em;
  }

  .pp-policy-view-sub {
    margin: 0;
    font-size: 13px;
    color: #64748b;
    line-height: 1.55;
    max-width: 720px;
  }

  .pp-policy-view-fields {
    display: flex;
    flex-direction: column;
    gap: 0;
    margin-top: 20px;
  }

  .pp-policy-view-field {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
    padding: 12px 0;
    border-bottom: 1px solid #f1f5f9;
  }

  .pp-policy-view-field:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .pp-policy-view-field:first-child {
    padding-top: 0;
  }

  .pp-policy-view-field-lead {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .pp-policy-view-field-icon {
    flex-shrink: 0;
    color: #64748b;
  }

  .pp-policy-view-label {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #64748b;
    white-space: nowrap;
    line-height: 1;
  }

  .pp-policy-view-value {
    flex: 1;
    min-width: 0;
    font-size: 14px;
    font-weight: 600;
    color: #0f172a;
    line-height: 1.5;
  }

  .pp-policy-view--fields-only .pp-policy-view-fields {
    margin-top: 0;
  }

  @media (max-width: 640px) {
    .pp-policy-view-field {
      flex-direction: column;
      gap: 6px;
    }
  }
`;

/**
 * Fiche politique en lecture seule — alignée sur le design CNCPP (vert institutionnel).
 * Affiche département, domaine et horizon temporel.
 */
export default function PolitiquePubliquePolicyDetailView({
  policyMeta,
  title,
  showHeader = true,
  department = null,
  domainLabelOverride = null,
}) {
  const pm = useMemo(() => normalizePolicyMeta(policyMeta), [policyMeta]);
  const displayTitle =
    String(title ?? "").trim() ||
    String(resolveIntitulePolitique(pm) || pm.intitulePolitique || "").trim() ||
    "Politique publique";
  const domaine =
    String(domainLabelOverride || "").trim() || domainLabel(pm) || "—";
  const showDepartment = department != null;
  const dept = String(department || "").trim() || "—";

  const fields = (
    <div className="pp-policy-view-fields">
      {showDepartment ? (
        <div className="pp-policy-view-field">
          <span className="pp-policy-view-field-lead">
            <Building2 size={16} strokeWidth={2.2} className="pp-policy-view-field-icon" aria-hidden />
            <span className="pp-policy-view-label">Département</span>
          </span>
          <span className="pp-policy-view-value">{dept}</span>
        </div>
      ) : null}
      <div className="pp-policy-view-field">
        <span className="pp-policy-view-field-lead">
          <Layers size={16} strokeWidth={2.2} className="pp-policy-view-field-icon" aria-hidden />
          <span className="pp-policy-view-label">Domaine</span>
        </span>
        <span className="pp-policy-view-value">{domaine}</span>
      </div>
      <div className="pp-policy-view-field">
        <span className="pp-policy-view-field-lead">
          <CalendarRange size={16} strokeWidth={2.2} className="pp-policy-view-field-icon" aria-hidden />
          <span className="pp-policy-view-label">Horizon temporel</span>
        </span>
        <span className="pp-policy-view-value">{formatPolicyHorizonRange(pm) || "—"}</span>
      </div>
    </div>
  );

  return (
    <div className={`pp-policy-view${showHeader ? "" : " pp-policy-view--fields-only"}`}>
      <style>{PP_POLICY_VIEW_CSS}</style>
      {showHeader ? (
        <>
          <header className="pp-policy-view-head">
            <div className="pp-policy-view-icon" aria-hidden>
              <Globe size={24} strokeWidth={2} />
            </div>
            <div>
              <span className="pp-policy-view-badge">Politique publique</span>
              <h2 className="pp-policy-view-title">{displayTitle}</h2>
              <p className="pp-policy-view-sub">
                Fiche Phase 1 — données issues du formulaire « politique publique concernée ».
              </p>
            </div>
          </header>
          {fields}
        </>
      ) : (
        fields
      )}
    </div>
  );
}
