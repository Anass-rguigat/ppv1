import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import IndicatorDomainAnalysePanel from "../../../../components/indicateurs/IndicatorDomainAnalysePanel";
import PolicyPickerPanel from "../_shared/PolicyPickerPanel";
import ScopeIndexPanel from "../_shared/ScopeIndexPanel";
import DomainDashboardYearPicker from "../domaines/DomainDashboardYearPicker";
import { useObsNavigation, useObsPolicyBundle } from "../useObsPublic";
import { usePortalPageContent } from "../../../../ims/usePortalPageContent";
import "../../../../styles/domain-dashboard.css";

export default function MinistereDashboardPage() {
  const { content: pageContent } = usePortalPageContent("ministeres");
  const { ministrySlug, policySlug } = useParams();
  const navigate = useNavigate();
  const { nav, years, loading: navLoading, error: navError, defaultYear } = useObsNavigation();
  const tree = nav.ministries || [];

  const [expandedMinistryKey, setExpandedMinistryKey] = useState(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [year, setYear] = useState(defaultYear);

  const showScopeIndex = !ministrySlug;

  useEffect(() => {
    if (years.length) setYear((y) => (years.includes(y) ? y : defaultYear));
  }, [years, defaultYear]);

  const ministry = useMemo(() => {
    if (!ministrySlug) return null;
    return tree.find((m) => m.key === ministrySlug) || null;
  }, [tree, ministrySlug]);

  const policy = useMemo(() => {
    if (!policySlug || !ministry?.policies) return null;
    return ministry.policies.find((p) => p.id === policySlug || p.slug === policySlug) || null;
  }, [ministry, policySlug]);

  const showPolicyPicker = Boolean(ministry && !policy);

  useEffect(() => {
    if (ministrySlug) setExpandedMinistryKey(ministrySlug);
    else setExpandedMinistryKey(null);
  }, [ministrySlug]);

  const { bundle, loading: bundleLoading } = useObsPolicyBundle(
    policy ? policy.slug || policy.id : null,
    year,
  );

  const goToIndex = useCallback(() => {
    setExpandedMinistryKey(null);
    navigate("/politiques/ministeres");
    setMobileSidebarOpen(false);
  }, [navigate]);

  const handleMinistryActivate = useCallback(
    (key) => {
      setExpandedMinistryKey(key);
      navigate(`/politiques/ministeres/${key}`);
      setMobileSidebarOpen(false);
    },
    [navigate],
  );

  const selectPolicy = useCallback(
    (mKey, pId) => {
      setExpandedMinistryKey(mKey);
      navigate(`/politiques/ministeres/${mKey}/${pId}`);
      setMobileSidebarOpen(false);
    },
    [navigate],
  );

  if (navLoading) {
    return (
      <div className="domain-dashboard domain-dashboard--ministries" style={{ padding: 48, textAlign: "center" }}>
        Chargement…
      </div>
    );
  }

  if (navError) {
    return (
      <div className="domain-dashboard domain-dashboard--ministries" style={{ padding: 48, textAlign: "center", color: "#b91c1c" }}>
        Erreur de chargement.
      </div>
    );
  }

  if (ministrySlug && !ministry) {
    return (
      <div className="domain-dashboard domain-dashboard--ministries" style={{ padding: 48, textAlign: "center", color: "#64748b" }}>
        Ministère introuvable.
        <div style={{ marginTop: 16 }}>
          <Link to="/politiques/ministeres">Retour aux ministères</Link>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`domain-dashboard domain-dashboard--ministries ${showScopeIndex ? "domain-dashboard--explorer" : showPolicyPicker ? "domain-dashboard--picker" : ""}`}
    >
      <div className="dd-mobile-bar">
        <div className="dd-mobile-top">
          <button
            type="button"
            className="dd-mobile-burger"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Ouvrir la navigation des ministères"
          >
            <span className="material-symbols-outlined mat">menu</span>
          </button>
          <span className="dd-mobile-top-title">Ministères</span>
        </div>
      </div>
      <button
        type="button"
        className={`dd-sidebar-backdrop ${mobileSidebarOpen ? "show" : ""}`}
        onClick={() => setMobileSidebarOpen(false)}
        aria-label="Fermer"
      />

      <div className="dd-body-wrap">
        <aside className={`dd-sidebar ${mobileSidebarOpen ? "dd-mobile-open" : ""}`} aria-label="Ministères">
          <div className="dd-sidebar-brand" />
          <div className="dd-sidebar-mobile-head">
            <button type="button" className="dd-mobile-close" onClick={() => setMobileSidebarOpen(false)} aria-label="Fermer">
              <span className="material-symbols-outlined mat">close</span>
            </button>
          </div>
          <div className="dd-sidebar-header">
            <div className="dd-sidebar-header-label">MINISTÈRES</div>
          </div>
          <button
            type="button"
            className={`dd-sidebar-overview ${showScopeIndex ? "dd-active" : ""}`}
            onClick={goToIndex}
          >
            <span className="material-symbols-outlined mat">grid_view</span>
            Vue d&apos;ensemble
          </button>
          <div style={{ flex: 1, padding: "8px 0", position: "relative" }}>
            {tree.map((m) => {
              const isExpanded = expandedMinistryKey === m.key;
              const isActive = ministry?.key === m.key;
              return (
                <div key={m.key} className="dd-domain-group">
                  <button
                    type="button"
                    className={`dd-domain-item ${isActive ? "dd-active" : ""} ${isExpanded ? "dd-expanded" : ""}`}
                    onClick={() => handleMinistryActivate(m.key)}
                  >
                    <span className="dd-domain-icon">
                      <span className="material-symbols-outlined mat">{m.icon}</span>
                    </span>
                    <span className="dd-domain-label">{m.label}</span>
                    <span className="material-symbols-outlined dd-domain-chevron">expand_more</span>
                  </button>
                  <div className={`dd-sub-links ${isExpanded ? "dd-open" : ""}`}>
                    <div className="dd-sub-links-inner">
                      {m.policies.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className={`dd-sub-link ${policy && (p.id === policy.id || p.slug === policy.id) && m.key === ministry?.key ? "dd-active" : ""}`}
                          onClick={() => selectPolicy(m.key, p.slug || p.id)}
                        >
                          {p.title}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        <main className="dd-main">
          {!showScopeIndex && !showPolicyPicker ? (
            <header className="dd-page-header dd-page-header--domain-main">
              <div className="dd-breadcrumb">
                <Link to="/politiques/ministeres">Ministères</Link>
                <span className="dd-bc-sep">›</span>
                <Link to={`/politiques/ministeres/${ministry.key}`}>{ministry.label}</Link>
                <span className="dd-bc-sep">›</span>
                <span className="dd-bc-active">{policy.title}</span>
              </div>
              <div className="dd-header-actions">
                <DomainDashboardYearPicker years={years.length ? years : [year]} value={year} onChange={setYear} />
              </div>
            </header>
          ) : null}

          <div className="dd-main-stack">
            {showScopeIndex ? (
              <ScopeIndexPanel
                scopeTitle={pageContent?.scope_title || "Ministères"}
                scopeTitleAccent={pageContent?.scope_title_accent || "partenaires"}
                scopeLead={
                  pageContent?.scope_lead ||
                  "Accédez aux politiques publiques par ministère de tutelle. Choisissez un ministère pour découvrir les fiches qui lui sont rattachées."
                }
                items={tree}
                buildItemHref={(m) => `/politiques/ministeres/${m.key}`}
                getItemTitle={(m) => m.label}
                getItemIcon={(m) => m.icon || "account_balance"}
                getItemBadge={(m) => m.abbr}
                searchPlaceholder={tree.length >= 5 ? "Rechercher un ministère…" : undefined}
                emptyMessage="Aucun ministère configuré pour le moment."
              />
            ) : showPolicyPicker ? (
              <PolicyPickerPanel
                scopeTitle={ministry.label}
                scopeIcon={ministry.icon}
                policies={ministry.policies || []}
                buildPolicyHref={(p) => `/politiques/ministeres/${ministry.key}/${p.slug || p.id}`}
                backTo="/politiques/ministeres"
                backLabel="Tous les ministères"
              />
            ) : (
              <div className="dd-indicator-host">
                {bundleLoading ? (
                  <p style={{ padding: 32, textAlign: "center", color: "#64748b" }}>Chargement…</p>
                ) : (
                  <IndicatorDomainAnalysePanel
                    layout="nested"
                    indicator={bundle?.indicator}
                    visibility={bundle?.visibility}
                    visible
                    regionalWorkspace={bundle?.regionalWorkspace}
                    policySlug={policy?.slug || policy?.id}
                    policy={bundle?.policy ?? policy}
                    domain={{
                      key: ministry.key,
                      label: ministry.label,
                      icon: ministry.icon,
                      dashboardScope: "ministry",
                    }}
                    year={year}
                    documents={bundle?.documents}
                  />
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
