import styles from "./HomeStatsBar.module.css";
import { formatHomeStatValue, useHomePortalStats } from "../useHomePortalStats";

const BRONZE = "#b8954a";

const IconPolicy = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
);

const IconBuilding = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="4" y="2" width="16" height="20" rx="2" />
    <path d="M9 22v-4h6v4" />
    <path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01" />
  </svg>
);

const IconDomain = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

const IconChart = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 3v18h18" />
    <path d="M7 16v-5" />
    <path d="M12 16V8" />
    <path d="M17 16v-9" />
  </svg>
);

const IconDocument = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6" />
    <path d="M8 13h8M8 17h5" />
  </svg>
);

const STAT_DEFS = [
  { id: "policies", label: "Politiques publiques", Icon: IconPolicy },
  { id: "ministries", label: "Ministères partenaires", Icon: IconBuilding },
  { id: "domains", label: "Domaines d'action", Icon: IconDomain },
  { id: "tools", label: "Outils d'analyse", Icon: IconChart },
  { id: "resources", label: "Ressources et documents", Icon: IconDocument },
];

export default function HomeStatsBar() {
  const { stats, loading } = useHomePortalStats();

  return (
    <div className={styles.statsBridge}>
      <div
        className={styles.statsBar}
        role="list"
        aria-label="Indicateurs clés de la plateforme"
        aria-busy={loading || undefined}
      >
        {STAT_DEFS.map(({ id, label, Icon }) => (
          <div key={id} className={styles.statsItem} role="listitem">
            <span className={styles.statsIcon} style={{ color: BRONZE }}>
              <Icon />
            </span>
            <strong className={styles.statsValue}>{formatHomeStatValue(id, stats)}</strong>
            <span className={styles.statsLabel}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
