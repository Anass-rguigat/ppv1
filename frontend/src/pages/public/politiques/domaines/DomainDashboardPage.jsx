import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import IndicatorDomainAnalysePanel from "../../../../components/indicateurs/IndicatorDomainAnalysePanel";
import PolicyPickerPanel from "../_shared/PolicyPickerPanel";
import ScopeIndexPanel from "../_shared/ScopeIndexPanel";
import DomainDashboardYearPicker from "./DomainDashboardYearPicker";
import { useObsNavigation, useObsPolicyBundle } from "../useObsPublic";
import { usePortalPageContent } from "../../../../ims/usePortalPageContent";
import "../../../../styles/domain-dashboard.css";

export default function DomainDashboardPage() {
  const { content: pageContent } = usePortalPageContent("domaines");
  const { domainSlug, policySlug } = useParams();
  const navigate = useNavigate();
  const { nav, years, loading: navLoading, error: navError, defaultYear } = useObsNavigation();
  const tree = nav.domains || [];

  const [expandedDomainKey, setExpandedDomainKey] = useState(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [year, setYear] = useState(defaultYear);

  const showScopeIndex = !domainSlug;

  useEffect(() => {
    if (years.length) setYear((y) => (years.includes(y) ? y : defaultYear));
  }, [years, defaultYear]);

  const domain = useMemo(() => {
    if (!domainSlug) return null;
    return tree.find((d) => d.key === domainSlug) || null;
  }, [tree, domainSlug]);

  const policy = useMemo(() => {
    if (!policySlug || !domain?.policies) return null;
    return domain.policies.find((p) => p.id === policySlug || p.slug === policySlug) || null;
  }, [domain, policySlug]);

  const showPolicyPicker = Boolean(domain && !policy);

  useEffect(() => {
    if (domainSlug) setExpandedDomainKey(domainSlug);
    else setExpandedDomainKey(null);
  }, [domainSlug]);

  const { bundle, loading: bundleLoading } = useObsPolicyBundle(
    policy ? policy.slug || policy.id : null,
    year,
  );

  const goToIndex = useCallback(() => {
    setExpandedDomainKey(null);
    navigate("/politiques/domaines");
    setMobileSidebarOpen(false);
  }, [navigate]);

  const handleDomainActivate = useCallback(
    (key) => {
      setExpandedDomainKey(key);
      navigate(`/politiques/domaines/${key}`);
      setMobileSidebarOpen(false);
    },
    [navigate],
  );

  const selectPolicy = useCallback(
    (dKey, pId) => {
      setExpandedDomainKey(dKey);
      navigate(`/politiques/domaines/${dKey}/${pId}`);
      setMobileSidebarOpen(false);
    },
    [navigate],
  );

  if (navLoading) {
    return (
      <div className="domain-dashboard" style={{ padding: 48, textAlign: "center", color: "#64748b" }}>
        Chargement du portail…
      </div>
    );
  }

  if (navError) {
    return (
      <div className="domain-dashboard" style={{ padding: 48, textAlign: "center", color: "#b91c1c" }}>
        Impossible de charger les politiques publiques. Vérifiez que l&apos;API est démarrée.
      </div>
    );
  }

  if (domainSlug && !domain) {
    return (
      <div className="domain-dashboard" style={{ padding: 48, textAlign: "center", color: "#64748b" }}>
        Domaine introuvable.
        <div style={{ marginTop: 16 }}>
          <Link to="/politiques/domaines">Retour aux domaines</Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`domain-dashboard ${showScopeIndex ? "domain-dashboard--explorer" : showPolicyPicker ? "domain-dashboard--picker" : ""}`}>
      <div className="dd-mobile-bar">
        <div className="dd-mobile-top">
          <button
            type="button"
            className="dd-mobile-burger"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Ouvrir la navigation des domaines"
          >
            <span className="material-symbols-outlined mat">menu</span>
          </button>
          <span className="dd-mobile-top-title">Domaines d&apos;action</span>
        </div>
      </div>
      <button
        type="button"
        className={`dd-sidebar-backdrop ${mobileSidebarOpen ? "show" : ""}`}
        onClick={() => setMobileSidebarOpen(false)}
        aria-label="Fermer le panneau latéral"
      />

      <div className="dd-body-wrap">
        <aside className={`dd-sidebar ${mobileSidebarOpen ? "dd-mobile-open" : ""}`} aria-label="Domaines d'action">
          <div className="dd-sidebar-brand" />
          <div className="dd-sidebar-mobile-head">
            <button type="button" className="dd-mobile-close" onClick={() => setMobileSidebarOpen(false)} aria-label="Fermer">
              <span className="material-symbols-outlined mat">close</span>
            </button>
          </div>
          <div className="dd-sidebar-header">
            <div className="dd-sidebar-header-label">DOMAINES D&apos;ACTION</div>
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
            {tree.map((d) => {
              const isExpanded = expandedDomainKey === d.key;
              const isActiveDomain = domain?.key === d.key;
              return (
                <div key={d.key} className="dd-domain-group">
                  <button
                    type="button"
                    className={`dd-domain-item ${isActiveDomain ? "dd-active" : ""} ${isExpanded ? "dd-expanded" : ""}`}
                    onClick={() => handleDomainActivate(d.key)}
                  >
                    <span className="dd-domain-icon">
                      <span className="material-symbols-outlined mat">{d.icon}</span>
                    </span>
                    <span className="dd-domain-label">{d.label}</span>
                    <span className="material-symbols-outlined dd-domain-chevron">expand_more</span>
                  </button>
                  <div className={`dd-sub-links ${isExpanded ? "dd-open" : ""}`}>
                    <div className="dd-sub-links-inner">
                      {(d.policies || []).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className={`dd-sub-link ${policy && (p.id === policy.id || p.slug === policy.id) && d.key === domain?.key ? "dd-active" : ""}`}
                          onClick={() => selectPolicy(d.key, p.slug || p.id)}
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
              <div>
                <div className="dd-breadcrumb">
                  <Link to="/politiques/domaines">Domaines d&apos;action</Link>
                  <span className="dd-bc-sep">›</span>
                  <Link to={`/politiques/domaines/${domain.key}`}>{domain.label}</Link>
                  <span className="dd-bc-sep">›</span>
                  <span className="dd-bc-active" aria-current="page">
                    {policy.title}
                  </span>
                </div>
              </div>
              <div className="dd-header-actions">
                <DomainDashboardYearPicker
                  years={years.length ? years : [year]}
                  value={year}
                  onChange={setYear}
                />
              </div>
            </header>
          ) : null}

          <div className="dd-main-stack">
            {showScopeIndex ? (
              <ScopeIndexPanel
                scopeTitle={pageContent?.scope_title || "Domaines"}
                scopeTitleAccent={pageContent?.scope_title_accent || "d'action"}
                scopeLead={
                  pageContent?.scope_lead ||
                  "Explorez les politiques publiques par grand domaine thématique. Sélectionnez un domaine pour accéder aux fiches associées."
                }
                items={tree}
                buildItemHref={(d) => `/politiques/domaines/${d.key}`}
                getItemTitle={(d) => d.label}
                getItemIcon={(d) => d.icon || "folder"}
                searchPlaceholder={tree.length >= 5 ? "Rechercher un domaine…" : undefined}
                emptyMessage="Aucun domaine configuré pour le moment."
              />
            ) : showPolicyPicker ? (
              <PolicyPickerPanel
                scopeTitle={domain.label}
                scopeIcon={domain.icon}
                policies={domain.policies || []}
                buildPolicyHref={(p) => `/politiques/domaines/${domain.key}/${p.slug || p.id}`}
                backTo="/politiques/domaines"
                backLabel="Tous les domaines"
              />
            ) : (
              <div className="dd-indicator-host">
                {bundleLoading ? (
                  <p style={{ padding: 32, textAlign: "center", color: "#64748b" }}>Chargement des indicateurs…</p>
                ) : (
                  <IndicatorDomainAnalysePanel
                    layout="nested"
                    indicator={bundle?.indicator ?? null}
                    visibility={bundle?.visibility ?? {}}
                    visible
                    regionalWorkspace={bundle?.regionalWorkspace}
                    policySlug={policy?.slug || policy?.id}
                    policy={bundle?.policy ?? policy}
                    domain={{ ...domain, dashboardScope: "domain" }}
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
