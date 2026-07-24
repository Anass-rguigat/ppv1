import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Building2,
  ChevronDown,
  GitBranch,
  Search,
  Target,
  X,
} from "lucide-react";
import {
  useObsInterdependenceMatrix,
  useObsInterdependencesNavigation,
} from "./useObsInterdependences";

// ═══════════════════════════════════════════════════════════════════════════════
// UI META
// ═══════════════════════════════════════════════════════════════════════════════

const LINK_TYPE_META = {
  synergie: {
    label: "Synergie",
    badgeClass: "mi-badge--synergie",
    filterClass: "mi-filter--synergie",
    rowClass: "mi-matrix-row--synergie",
    description: "Convergence des leviers et des cibles",
  },
  complementarite: {
    label: "Complémentarité",
    badgeClass: "mi-badge--complementarite",
    filterClass: "mi-filter--complementarite",
    rowClass: "mi-matrix-row--complementarite",
    description: "Articulation des périmètres sans duplication",
  },
  neutralite: {
    label: "Neutralité",
    badgeClass: "mi-badge--neutralite",
    filterClass: "mi-filter--neutralite",
    rowClass: "mi-matrix-row--neutralite",
    description: "Peu d'effets croisés entre les politiques",
  },
  chevauchement: {
    label: "Chevauchement",
    badgeClass: "mi-badge--chevauchement",
    filterClass: "mi-filter--chevauchement",
    rowClass: "mi-matrix-row--chevauchement",
    description: "Recouvrement ou redondance à traiter",
  },
};

const FILTER_OPTIONS = [
  { id: "all", label: "Tous les liens" },
  { id: "synergie", label: "Synergie" },
  { id: "complementarite", label: "Complémentarité" },
  { id: "neutralite", label: "Neutralité" },
  { id: "chevauchement", label: "Chevauchement" },
];

function natureParagraph(linkType, policyTitle, objectiveName) {
  const safePol = policyTitle || "la politique de référence";
  const safeObj = objectiveName || "cette politique sectorielle";

  if (linkType === "synergie") {
    return {
      keyword: "Synergie",
      text: `Les leviers de « ${safePol} » et ceux de « ${safeObj} » convergent : cibles compatibles, calendriers alignables et effets cumulatifs attendus sur les résultats.`,
    };
  }
  if (linkType === "complementarite") {
    return {
      keyword: "Complémentarité",
      text: `« ${safeObj} » et « ${safePol} » se complètent : périmètres et instruments s'articulent sans se dupliquer, avec des effets attendus cohérents sur la chaîne de résultats.`,
    };
  }
  if (linkType === "chevauchement") {
    return {
      keyword: "Chevauchement",
      text: `Des objectifs ou instruments de « ${safePol} » et « ${safeObj} » se recouvrent : risque de redondance, doubles emplois ou dilution des responsabilités à traiter en priorité.`,
    };
  }
  return {
    keyword: "Neutralité",
    text: `Les objectifs de « ${safePol} » et de « ${safeObj} » sont peu liés : ils peuvent évoluer de manière indépendante, avec peu d'effets croisés sur leurs résultats respectifs.`,
  };
}

function CustomSelect({ label, value, options, onChange, disabled }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const selectedLabel = useMemo(() => {
    return options.find((o) => o.value === value)?.label || "";
  }, [options, value]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!wrapRef.current) return;
      if (!wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  useEffect(() => {
    const onEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onEsc);
    return () => document.removeEventListener("keydown", onEsc);
  }, []);

  return (
    <div
      style={{
        ...styles.selectorGroup,
        ...(open ? { zIndex: 120 } : null),
      }}
      ref={wrapRef}
    >
      <div style={styles.selectorLabel}>{label}</div>
      <button
        type="button"
        style={{
          ...styles.selectButton,
          ...(disabled ? styles.selectButtonDisabled : null),
          ...(open ? styles.selectButtonOpen : null),
        }}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span style={styles.selectButtonText}>{selectedLabel || "— Sélectionner —"}</span>
        <ChevronDown size={16} style={{ ...styles.selectChevron, transform: open ? "rotate(180deg)" : "rotate(0deg)" }} />
      </button>

      {open && !disabled && (
        <div style={styles.dropdown} role="listbox" tabIndex={-1}>
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                type="button"
                key={opt.value}
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                style={{
                  ...styles.dropdownItem,
                  ...(isSelected ? styles.dropdownItemSelected : null),
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function MatriceInterdependances() {
  const { data: navData, loading: navLoading, error: navError } = useObsInterdependencesNavigation();

  const domainOptions = useMemo(() => navData?.domains || [], [navData]);

  const [selectedDomainId, setSelectedDomainId] = useState("");
  const selectedDomain = useMemo(
    () => domainOptions.find((d) => d.id === selectedDomainId) || null,
    [domainOptions, selectedDomainId],
  );

  const policyOptions = useMemo(() => selectedDomain?.policies || [], [selectedDomain]);

  const [selectedPolicyId, setSelectedPolicyId] = useState("");
  const { matrix, loading: matrixLoading, error: matrixError } = useObsInterdependenceMatrix(
    selectedPolicyId || null,
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  useEffect(() => {
    if (!navData) return;
    const fallbackDomain = navData.defaultDomainId || domainOptions[0]?.id || "";
    setSelectedDomainId((prev) => (prev && domainOptions.some((d) => d.id === prev) ? prev : fallbackDomain));
  }, [navData, domainOptions]);

  useEffect(() => {
    const first = policyOptions[0]?.id;
    setSelectedPolicyId((prev) => {
      if (prev && policyOptions.some((p) => String(p.id) === String(prev))) return String(prev);
      return first != null && first !== "" ? String(first) : "";
    });
  }, [policyOptions]);

  useEffect(() => {
    setSearchQuery("");
    setActiveFilter("all");
  }, [selectedPolicyId, selectedDomainId]);

  const selectedPolicy = useMemo(() => {
    if (!selectedPolicyId) return null;
    return policyOptions.find((p) => String(p.id) === String(selectedPolicyId)) || null;
  }, [policyOptions, selectedPolicyId]);

  const referencePolicyTitle = matrix?.policyTitle || selectedPolicy?.title || "";

  const matrixRows = useMemo(() => {
    return (matrix?.entries || []).map((entry, index) => {
      const linkType = entry.linkType || "neutralite";
      const fallback = natureParagraph(linkType, referencePolicyTitle, entry.label);
      const keyword = LINK_TYPE_META[linkType]?.label || fallback.keyword;
      const text = entry.description?.trim() || fallback.text;
      return {
        id: entry.id ?? `entry-${index}`,
        label: entry.label,
        linkType,
        keyword,
        text,
        department: entry.department,
      };
    });
  }, [matrix?.entries, referencePolicyTitle]);

  const stats = useMemo(() => {
    const counts = { synergie: 0, complementarite: 0, neutralite: 0, chevauchement: 0 };
    matrixRows.forEach((row) => {
      counts[row.linkType] += 1;
    });
    return { total: matrixRows.length, ...counts };
  }, [matrixRows]);

  const filteredRows = useMemo(() => {
    let rows = matrixRows;
    if (activeFilter !== "all") {
      rows = rows.filter((row) => row.linkType === activeFilter);
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (row) =>
        row.label.toLowerCase().includes(q) ||
        row.department.toLowerCase().includes(q) ||
        row.keyword.toLowerCase().includes(q) ||
        row.text.toLowerCase().includes(q)
    );
  }, [activeFilter, matrixRows, searchQuery]);

  const config = navData?.config || {};
  const pageLoading = navLoading && !navData;
  const showEmptyNav = !navLoading && !navError && domainOptions.length === 0;

  return (
    <div style={styles.page}>
      <style>{CSS}</style>

      <div style={styles.hero}>
        <div style={styles.heroGlow} />
        <div style={styles.heroInner}>
          <h1 className="mi-hero-title" style={styles.heroTitle}>
            {config.heroTitle || (
              <>
                Matrice des<br />
                interdépendances
              </>
            )}
          </h1>
          <p style={styles.heroDesc}>
            {config.heroDescription ||
              "Évaluez la cohérence entre les politiques publiques de référence et les trajectoires sectorielles."}
          </p>
        </div>
      </div>

      <div style={styles.body}>
        {pageLoading && <p style={{ textAlign: "center", color: "#64748b" }}>Chargement…</p>}
        {navError && (
          <p style={{ textAlign: "center", color: "#b91c1c" }}>
            Impossible de charger les domaines et politiques.
          </p>
        )}
        {showEmptyNav && (
          <p style={{ textAlign: "center", color: "#64748b" }}>
            Aucune matrice d'interdépendances publiée pour le moment.
          </p>
        )}

        {!pageLoading && !showEmptyNav && (
        <div style={styles.matrixCard}>
          <div style={styles.matrixCardBg} />

          <div style={styles.matrixCardHeader}>
            <div style={styles.headerTitleGroup}>
              <div style={styles.headerIcon}>
                <GitBranch size={22} />
              </div>
              <div>
                <h2 style={styles.matrixCardTitle}>{config.matrixTitle || "Matrice des interdépendances"}</h2>
                <p style={styles.matrixCardDesc}>
                  {config.matrixDescription ||
                    "Analyse croisée des liens entre la politique de référence et les politiques sectorielles."}
                </p>
              </div>
            </div>

            <div style={styles.selectorRow}>
              <CustomSelect
                label="Domaine"
                value={selectedDomainId}
                disabled={!domainOptions.length}
                options={domainOptions.map((d) => ({ value: d.id, label: d.label }))}
                onChange={setSelectedDomainId}
              />
              <CustomSelect
                label="Politique publique"
                value={selectedPolicyId}
                disabled={!policyOptions.length}
                options={policyOptions.map((p) => ({ value: String(p.id), label: p.title }))}
                onChange={setSelectedPolicyId}
              />
            </div>
          </div>

          {selectedPolicy && (
            <div className="mi-reference-banner">
              <div className="mi-reference-icon">
                <Target size={18} />
              </div>
              <div className="mi-reference-copy">
                <span className="mi-reference-label">Politique de référence</span>
                <span className="mi-reference-title">{referencePolicyTitle}</span>
              </div>
              {selectedDomain?.label && (
                <span className="mi-domain-chip">{selectedDomain.label}</span>
              )}
            </div>
          )}

          {matrixLoading && selectedPolicyId && (
            <p style={{ padding: "0 24px", color: "#64748b" }}>Chargement de la matrice…</p>
          )}
          {matrixError && selectedPolicyId && (
            <p style={{ padding: "0 24px", color: "#b91c1c" }}>Impossible de charger la matrice.</p>
          )}

          <div className="mi-stats-row">
            <div className="mi-stat-card">
              <div className="mi-stat-value">{stats.total}</div>
              <div className="mi-stat-label">Politiques analysées</div>
            </div>
            <div className="mi-stat-card mi-stat-card--synergie">
              <div className="mi-stat-value">{stats.synergie}</div>
              <div className="mi-stat-label">Synergie</div>
            </div>
            <div className="mi-stat-card mi-stat-card--complementarite">
              <div className="mi-stat-value">{stats.complementarite}</div>
              <div className="mi-stat-label">Complémentarité</div>
            </div>
            <div className="mi-stat-card mi-stat-card--neutralite">
              <div className="mi-stat-value">{stats.neutralite}</div>
              <div className="mi-stat-label">Neutralité</div>
            </div>
            <div className="mi-stat-card mi-stat-card--chevauchement">
              <div className="mi-stat-value">{stats.chevauchement}</div>
              <div className="mi-stat-label">Chevauchement</div>
            </div>
          </div>

          <div className="mi-toolbar">
            <div className="mi-search-wrap">
              <Search size={16} className="mi-search-icon" aria-hidden />
              <input
                type="search"
                className="mi-search-input"
                placeholder="Rechercher une politique, un département ou un type de lien…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Rechercher dans la matrice"
              />
              {searchQuery && (
                <button
                  type="button"
                  className="mi-search-clear"
                  onClick={() => setSearchQuery("")}
                  aria-label="Effacer la recherche"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="mi-filter-group" role="group" aria-label="Filtrer par type de lien">
              {FILTER_OPTIONS.map((opt) => {
                const count = opt.id === "all" ? stats.total : stats[opt.id] ?? 0;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`mi-filter-pill ${opt.id !== "all" ? LINK_TYPE_META[opt.id]?.filterClass || "" : ""} ${activeFilter === opt.id ? "mi-filter-pill--active" : ""}`}
                    onClick={() => setActiveFilter(opt.id)}
                    aria-pressed={activeFilter === opt.id}
                  >
                    {opt.label}
                    <span className="mi-filter-count">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mi-legend">
            {Object.entries(LINK_TYPE_META).map(([key, meta]) => (
              <div key={key} className="mi-legend-item">
                <span className={`mi-legend-dot mi-legend-dot--${key}`} />
                <span className="mi-legend-label">{meta.label}</span>
                <span className="mi-legend-desc">{meta.description}</span>
              </div>
            ))}
          </div>

          <div className="mi-matrix-scroll">
            {filteredRows.length === 0 ? (
              <div className="mi-empty">
                <div className="mi-empty-icon">
                  <Search size={28} />
                </div>
                <div className="mi-empty-title">Aucun résultat</div>
                <p className="mi-empty-text">
                  Ajustez votre recherche ou changez le filtre pour afficher d'autres interdépendances.
                </p>
                <button
                  type="button"
                  className="mi-empty-reset"
                  onClick={() => {
                    setSearchQuery("");
                    setActiveFilter("all");
                  }}
                >
                  Réinitialiser les filtres
                </button>
              </div>
            ) : (
              <table className="mi-matrix" role="grid" aria-label="Matrice d'interdépendance">
                <thead>
                  <tr>
                    <th scope="col" className="mi-th-index">#</th>
                    <th scope="col">Politique publique ou sectorielle</th>
                    <th scope="col">Département ministériel</th>
                    <th scope="col">Nature du lien</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row, index) => {
                    const meta = LINK_TYPE_META[row.linkType];
                    return (
                      <tr
                        key={row.id}
                        className={meta.rowClass}
                      >
                        <td className="mi-matrix-cell mi-matrix-cell--index">
                          <span className="mi-row-index">{String(index + 1).padStart(2, "0")}</span>
                        </td>
                        <td className="mi-matrix-cell mi-matrix-cell--policy">
                          <div className="mi-policy-cell">
                            <span className="mi-policy-name">{row.label}</span>
                          </div>
                        </td>
                        <td className="mi-matrix-cell mi-matrix-cell--dept">
                          <div className="mi-dept-cell">
                            <Building2 size={15} className="mi-dept-icon" aria-hidden />
                            <span>{row.department}</span>
                          </div>
                        </td>
                        <td className="mi-matrix-cell mi-matrix-cell--nature">
                          <div className="mi-nature-cell">
                            <span className={`mi-badge ${meta.badgeClass}`}>{row.keyword}</span>
                            <p className="mi-nature-text">{row.text}</p>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          <div className="mi-table-footer">
            <span>
              {filteredRows.length} ligne{filteredRows.length > 1 ? "s" : ""} affichée{filteredRows.length > 1 ? "s" : ""}
              {filteredRows.length !== stats.total ? ` sur ${stats.total}` : ""}
            </span>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f8fafc", fontFamily: "'Instrument Sans', sans-serif" },
  hero: {
    background:
      "radial-gradient(ellipse 80% 60% at 20% 30%, rgba(0, 163, 129, 0.18) 0%, transparent 55%), " +
      "radial-gradient(ellipse 50% 40% at 85% 75%, rgba(66, 149, 126, 0.12) 0%, transparent 50%), " +
      "linear-gradient(165deg, #041814 0%, #052920 30%, #083529 70%, #0a3d2e 100%)",
    padding: "80px 48px 72px",
    position: "relative",
    overflow: "hidden",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
  },
  heroGlow: {
    position: "absolute",
    top: "-50%",
    right: "-20%",
    width: 600,
    height: 600,
    background: "radial-gradient(circle, rgba(74, 222, 128, 0.06) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  heroInner: {
    position: "relative",
    zIndex: 1,
    maxWidth: 760,
    margin: "0 auto",
    textAlign: "center",
    animation: "heroFadeIn 0.8s ease-out",
  },
  heroTitle: {
    fontFamily: "'Sora', sans-serif",
    fontSize: 48,
    fontWeight: 800,
    color: "#f8fafc",
    lineHeight: 1.1,
    letterSpacing: "-0.03em",
    margin: "0 0 20px",
  },
  heroDesc: {
    fontSize: 17,
    color: "rgba(248,250,252,0.55)",
    lineHeight: 1.7,
    maxWidth: 580,
    margin: "0 auto",
    fontWeight: 400,
  },
  body: { maxWidth: 1400, margin: "0 auto", padding: "48px 56px 80px", width: "100%" },
  matrixCard: {
    background: "#fff",
    borderRadius: 24,
    border: "1px solid #e2e8f0",
    overflow: "visible",
    boxShadow: "0 10px 40px rgba(15,23,42,0.06)",
    position: "relative",
  },
  matrixCardBg: {
    position: "absolute",
    inset: 0,
    background: "radial-gradient(circle at 12% 8%, rgba(6, 95, 70, 0.04) 0%, transparent 55%)",
    pointerEvents: "none",
  },
  matrixCardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 24,
    padding: "32px 32px 24px",
    borderBottom: "1px solid #f1f5f9",
    position: "relative",
    zIndex: 40,
    flexWrap: "wrap",
  },
  headerTitleGroup: { display: "flex", gap: 16, alignItems: "center", flex: 1, minWidth: 280 },
  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#ecfdf5",
    color: "#065f46",
    flexShrink: 0,
    boxShadow: "0 2px 10px rgba(6,95,70,0.08)",
  },
  matrixCardTitle: {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontSize: 22,
    fontWeight: 800,
    color: "#0f172a",
    margin: "0 0 4px",
    letterSpacing: "-0.02em",
  },
  matrixCardDesc: {
    fontSize: 13,
    color: "#64748b",
    margin: 0,
    lineHeight: 1.5,
    maxWidth: 520,
  },
  selectorRow: {
    display: "flex",
    gap: 12,
    flexWrap: "wrap",
    alignItems: "flex-end",
    position: "relative",
    zIndex: 50,
  },
  selectorGroup: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    minWidth: 260,
    position: "relative",
    zIndex: 1,
  },
  selectorLabel: {
    fontSize: 11,
    fontWeight: 800,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: "0.10em",
  },
  selectButton: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    padding: "10px 12px",
    boxShadow: "0 1px 4px rgba(15,23,42,0.04)",
    transition: "border-color 0.15s ease, box-shadow 0.15s ease",
    cursor: "pointer",
    textAlign: "left",
  },
  selectButtonOpen: {
    borderColor: "#86efac",
    boxShadow: "0 0 0 3px rgba(34,197,94,0.12)",
  },
  selectButtonDisabled: { opacity: 0.6, cursor: "not-allowed" },
  selectButtonText: {
    fontSize: 13,
    fontWeight: 650,
    color: "#0f172a",
    fontFamily: "'Instrument Sans', sans-serif",
    overflow: "hidden",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
  },
  selectChevron: { color: "#64748b", flexShrink: 0, transition: "transform 0.15s ease" },
  dropdown: {
    position: "absolute",
    top: "calc(100% + 8px)",
    left: 0,
    right: 0,
    zIndex: 200,
    background: "#ffffff",
    border: "1px solid #e2e8f0",
    borderRadius: 14,
    boxShadow: "0 18px 50px rgba(15,23,42,0.14)",
    overflow: "hidden",
    maxHeight: 320,
    overflowY: "auto",
    padding: 6,
  },
  dropdownItem: {
    width: "100%",
    padding: "10px 12px",
    border: "none",
    background: "transparent",
    borderRadius: 10,
    cursor: "pointer",
    textAlign: "left",
    fontSize: 13,
    fontWeight: 650,
    color: "#0f172a",
    fontFamily: "'Instrument Sans', sans-serif",
    lineHeight: 1.3,
  },
  dropdownItemSelected: { background: "#ecfdf5", color: "#065f46" },
  contextSection: {
    marginTop: 32,
    background: "#fff",
    borderRadius: 24,
    padding: 32,
    border: "1px solid #e2e8f0",
    boxShadow: "0 4px 20px rgba(0,0,0,0.02)",
  },
  contextHeader: { display: "flex", alignItems: "center", gap: 16, marginBottom: 20 },
  contextIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f8fafc",
    color: "#0f172a",
    border: "1px solid #e2e8f0",
  },
  contextTitle: {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontSize: 18,
    fontWeight: 800,
    color: "#0f172a",
    margin: 0,
  },
  contextSub: { fontSize: 13, color: "#64748b", margin: "4px 0 0" },
  contextCard: {
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    borderRadius: 16,
    padding: 24,
  },
  contextPolicyTitle: {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontSize: 17,
    fontWeight: 800,
    color: "#0f172a",
    marginBottom: 10,
    lineHeight: 1.35,
  },
  contextBody: { color: "#475569", lineHeight: 1.75, fontSize: 14 },
};

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,600;12..96,700;12..96,800&family=Instrument+Sans:wght@400;500;600;700&display=swap');

  @keyframes heroFadeIn {
    from { opacity: 0; transform: translateY(12px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes miRowIn {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .mi-reference-banner {
    display: flex;
    align-items: center;
    gap: 14px;
    margin: 0 32px 24px;
    padding: 16px 18px;
    background: linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%);
    border: 1px solid #bbf7d0;
    border-radius: 16px;
    position: relative;
  }
  .mi-reference-icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    background: #065f46;
    color: #fff;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }
  .mi-reference-copy {
    display: flex;
    flex-direction: column;
    gap: 4px;
    flex: 1;
    min-width: 0;
  }
  .mi-reference-label {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #047857;
  }
  .mi-reference-title {
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 15px;
    font-weight: 700;
    color: #064e3b;
    line-height: 1.4;
  }
  .mi-domain-chip {
    flex-shrink: 0;
    padding: 6px 12px;
    border-radius: 999px;
    background: rgba(255,255,255,0.85);
    border: 1px solid #a7f3d0;
    font-size: 11px;
    font-weight: 700;
    color: #065f46;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .mi-stats-row {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 16px;
    padding: 0 32px 24px;
    position: relative;
  }
  .mi-stat-card {
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    padding: 18px 20px;
    transition: transform 0.2s ease, box-shadow 0.2s ease;
  }
  .mi-stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(15,23,42,0.06);
  }
  .mi-stat-card--synergie,
  .mi-stat-card--complementarite { background: linear-gradient(180deg, #ecfdf5 0%, #f8fafc 100%); border-color: #bbf7d0; }
  .mi-stat-card--neutralite { background: linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%); }
  .mi-stat-card--chevauchement { background: linear-gradient(180deg, #fef2f2 0%, #f8fafc 100%); border-color: #fecaca; }
  .mi-stat-value {
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 28px;
    font-weight: 800;
    color: #0f172a;
    line-height: 1;
  }
  .mi-stat-card--synergie .mi-stat-value,
  .mi-stat-card--complementarite .mi-stat-value { color: #047857; }
  .mi-stat-card--chevauchement .mi-stat-value { color: #b91c1c; }
  .mi-stat-label {
    margin-top: 6px;
    font-size: 11px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  .mi-toolbar {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 0 32px 20px;
    position: relative;
  }
  .mi-search-wrap {
    position: relative;
    display: flex;
    align-items: center;
  }
  .mi-search-icon {
    position: absolute;
    left: 14px;
    color: #94a3b8;
    pointer-events: none;
  }
  .mi-search-input {
    width: 100%;
    padding: 12px 42px 12px 42px;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    background: #fff;
    font-family: 'Instrument Sans', sans-serif;
    font-size: 14px;
    color: #0f172a;
    outline: none;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }
  .mi-search-input:focus {
    border-color: #86efac;
    box-shadow: 0 0 0 3px rgba(34,197,94,0.12);
  }
  .mi-search-input::placeholder { color: #94a3b8; }
  .mi-search-clear {
    position: absolute;
    right: 10px;
    width: 28px;
    height: 28px;
    border: none;
    border-radius: 8px;
    background: #f1f5f9;
    color: #64748b;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.15s ease;
  }
  .mi-search-clear:hover { background: #e2e8f0; color: #0f172a; }

  .mi-filter-group {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .mi-filter-pill {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 999px;
    border: 1px solid #e2e8f0;
    background: #fff;
    font-family: 'Instrument Sans', sans-serif;
    font-size: 12px;
    font-weight: 650;
    color: #475569;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .mi-filter-pill:hover {
    border-color: #cbd5e1;
    background: #f8fafc;
  }
  .mi-filter-pill--active {
    background: #0f172a;
    border-color: #0f172a;
    color: #f8fafc;
  }
  .mi-filter-pill--active.mi-filter--synergie,
  .mi-filter-pill--active.mi-filter--complementarite {
    background: #065f46;
    border-color: #065f46;
  }
  .mi-filter-pill--active.mi-filter--neutralite {
    background: #475569;
    border-color: #475569;
  }
  .mi-filter-pill--active.mi-filter--chevauchement {
    background: #b91c1c;
    border-color: #b91c1c;
  }
  .mi-filter-count {
    min-width: 22px;
    height: 22px;
    padding: 0 6px;
    border-radius: 999px;
    background: rgba(15,23,42,0.06);
    font-size: 11px;
    font-weight: 800;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .mi-filter-pill--active .mi-filter-count {
    background: rgba(255,255,255,0.18);
    color: inherit;
  }

  .mi-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 16px 28px;
    padding: 0 32px 20px;
    border-bottom: 1px solid #f1f5f9;
    position: relative;
  }
  .mi-legend-item {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  .mi-legend-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .mi-legend-dot--synergie,
  .mi-legend-dot--complementarite { background: #059669; }
  .mi-legend-dot--neutralite { background: #94a3b8; }
  .mi-legend-dot--chevauchement { background: #ef4444; }
  .mi-legend-label {
    font-size: 12px;
    font-weight: 700;
    color: #0f172a;
  }
  .mi-legend-desc {
    font-size: 12px;
    color: #94a3b8;
  }

  .mi-matrix-scroll {
    width: 100%;
    overflow: auto;
    max-height: min(68vh, 720px);
    -webkit-overflow-scrolling: touch;
    position: relative;
    border-radius: 0 0 24px 24px;
  }
  .mi-matrix {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    font-family: 'Instrument Sans', system-ui, sans-serif;
    font-size: 14px;
    line-height: 1.6;
    color: #334155;
  }
  .mi-matrix thead th {
    position: sticky;
    top: 0;
    z-index: 5;
    background: #0f172a;
    color: #f8fafc;
    font-weight: 700;
    font-size: 11px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    text-align: left;
    padding: 16px 18px;
    border-bottom: 1px solid #1e293b;
    white-space: nowrap;
  }
  .mi-th-index { width: 56px; text-align: center !important; }

  .mi-matrix tbody tr {
    animation: miRowIn 0.35s ease both;
    border-bottom: 1px solid #eef2f7;
  }
  .mi-matrix-row--synergie,
  .mi-matrix-row--complementarite {
    background: linear-gradient(90deg, rgba(5,150,105,0.07) 0%, rgba(236,253,245,0.45) 100%);
  }
  .mi-matrix-row--neutralite {
    background: linear-gradient(90deg, rgba(100,116,139,0.05) 0%, rgba(248,250,252,0.9) 100%);
  }
  .mi-matrix-row--chevauchement {
    background: linear-gradient(90deg, rgba(220,38,38,0.07) 0%, rgba(254,242,242,0.55) 100%);
  }

  .mi-matrix-cell {
    padding: 18px;
    vertical-align: top;
    border: none;
  }
  .mi-matrix-cell--index { text-align: center; width: 56px; }
  .mi-row-index {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 32px;
    height: 32px;
    border-radius: 10px;
    background: rgba(255,255,255,0.75);
    border: 1px solid rgba(15,23,42,0.06);
    font-size: 11px;
    font-weight: 800;
    color: #64748b;
    font-variant-numeric: tabular-nums;
  }
  .mi-matrix-cell--policy { min-width: 260px; max-width: 340px; width: 28%; }
  .mi-policy-name {
    font-weight: 700;
    color: #0f172a;
    line-height: 1.45;
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 14px;
  }
  .mi-matrix-cell--dept { min-width: 210px; max-width: 280px; width: 22%; }
  .mi-dept-cell {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    color: #475569;
    font-weight: 500;
    line-height: 1.5;
  }
  .mi-dept-icon {
    flex-shrink: 0;
    margin-top: 3px;
    color: #94a3b8;
  }
  .mi-matrix-cell--nature { min-width: 320px; }
  .mi-nature-cell { display: flex; flex-direction: column; gap: 10px; }
  .mi-badge {
    display: inline-flex;
    align-self: flex-start;
    padding: 5px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .mi-badge--synergie,
  .mi-badge--complementarite { background: #d1fae5; color: #065f46; border: 1px solid #a7f3d0; }
  .mi-badge--neutralite { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
  .mi-badge--chevauchement { background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; }
  .mi-nature-text {
    margin: 0;
    color: #475569;
    line-height: 1.65;
    font-size: 13px;
  }

  .mi-table-footer {
    padding: 14px 32px 18px;
    border-top: 1px solid #f1f5f9;
    font-size: 12px;
    font-weight: 600;
    color: #94a3b8;
    position: relative;
  }

  .mi-empty {
    padding: 64px 32px;
    text-align: center;
  }
  .mi-empty-icon {
    width: 64px;
    height: 64px;
    margin: 0 auto 16px;
    border-radius: 18px;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #94a3b8;
  }
  .mi-empty-title {
    font-family: 'Bricolage Grotesque', sans-serif;
    font-size: 18px;
    font-weight: 800;
    color: #0f172a;
    margin-bottom: 8px;
  }
  .mi-empty-text {
    margin: 0 auto 20px;
    max-width: 420px;
    color: #64748b;
    font-size: 14px;
    line-height: 1.6;
  }
  .mi-empty-reset {
    padding: 10px 18px;
    border-radius: 12px;
    border: 1px solid #e2e8f0;
    background: #fff;
    font-family: 'Instrument Sans', sans-serif;
    font-size: 13px;
    font-weight: 700;
    color: #0f172a;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .mi-empty-reset:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
  }

  @media (max-width: 1200px) {
    .mi-stats-row { grid-template-columns: repeat(3, 1fr); }
  }
  @media (max-width: 1024px) {
    .mi-stats-row { grid-template-columns: repeat(2, 1fr); }
    .mi-legend-desc { display: none; }
  }
  @media (max-width: 768px) {
    .mi-hero-title { font-size: 36px !important; }
    .mi-stats-row { grid-template-columns: 1fr 1fr; }
    .mi-reference-banner { flex-wrap: wrap; margin: 0 20px 20px; }
    .mi-toolbar, .mi-legend, .mi-table-footer { padding-left: 20px; padding-right: 20px; }
    .mi-matrix-card-header { padding: 24px 20px 20px !important; }
  }
`;
