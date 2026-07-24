import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import styles from "./PortalScopeExplorer.module.css";

/**
 * Explorer premium — index domaines/ministères ou choix de politique.
 */
export default function PortalScopeExplorer({
  eyebrow,
  title,
  titleAccent,
  lead,
  statPills = [],
  backTo,
  backLabel,
  items = [],
  emptyTitle = "Aucun contenu disponible",
  emptyMessage = "Revenez ultérieurement ou contactez l'administrateur.",
  searchPlaceholder,
  listLabel = "Sélection",
  cardCta = "Explorer",
  showSearchMin = 5,
}) {
  const [query, setQuery] = useState("");
  const showSearch = items.length >= showSearchMin && searchPlaceholder;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.subtitle?.toLowerCase().includes(q) ||
        item.badge?.toLowerCase().includes(q),
    );
  }, [items, query]);

  return (
    <div className={styles.portalScope}>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          {backTo ? (
            <Link to={backTo} className={styles.backLink}>
              <span className="material-symbols-outlined mat" aria-hidden="true">
                arrow_back
              </span>
              {backLabel}
            </Link>
          ) : null}

          {eyebrow ? (
            <p className={styles.eyebrow}>
              <span className={styles.eyebrowDot} aria-hidden="true" />
              {eyebrow}
            </p>
          ) : null}

          <h1 className={styles.title}>
            {title}
            {titleAccent ? (
              <>
                {" "}
                <span className={styles.titleAccent}>{titleAccent}</span>
              </>
            ) : null}
          </h1>

          {lead ? <p className={styles.lead}>{lead}</p> : null}

          {statPills.length > 0 ? (
            <div className={styles.heroMeta}>
              {statPills.map((pill) => (
                <span key={pill.label} className={styles.statPill}>
                  {pill.icon ? (
                    <span className="material-symbols-outlined mat">{pill.icon}</span>
                  ) : null}
                  {pill.label}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </header>

      <div className={styles.panel}>
        {items.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>
              <span className="material-symbols-outlined mat">inbox</span>
            </div>
            <p className={styles.emptyTitle}>{emptyTitle}</p>
            <p className={styles.emptyText}>{emptyMessage}</p>
          </div>
        ) : (
          <>
            {(showSearch || listLabel) && (
              <div className={styles.toolbar}>
                {listLabel ? <span className={styles.toolbarLabel}>{listLabel}</span> : <span />}
                {showSearch ? (
                  <div className={styles.searchWrap}>
                    <span className={`material-symbols-outlined mat ${styles.searchIcon}`}>search</span>
                    <input
                      type="search"
                      className={styles.searchInput}
                      placeholder={searchPlaceholder}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      aria-label={searchPlaceholder}
                    />
                  </div>
                ) : null}
              </div>
            )}

            <ul className={styles.grid}>
              {filtered.map((item, index) => (
                <li key={item.key} style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}>
                  <Link to={item.href} className={styles.card}>
                    <span className={styles.cardIcon} aria-hidden="true">
                      <span className="material-symbols-outlined mat">{item.icon || "folder"}</span>
                    </span>
                    <div className={styles.cardBody}>
                      {item.badge ? <span className={styles.cardBadge}>{item.badge}</span> : null}
                      <h2 className={styles.cardTitle}>{item.title}</h2>
                      {item.subtitle ? <p className={styles.cardMeta}>{item.subtitle}</p> : null}
                    </div>
                    <div className={styles.cardFooter}>
                      <span className={styles.cardCta}>{item.cta || cardCta}</span>
                      <span className={styles.cardArrow} aria-hidden="true">
                        <span className="material-symbols-outlined mat">arrow_forward</span>
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
              {filtered.length === 0 ? (
                <li className={styles.noResults}>Aucun résultat pour « {query} ».</li>
              ) : null}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
