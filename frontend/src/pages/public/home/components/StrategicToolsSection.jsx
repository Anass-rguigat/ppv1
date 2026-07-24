import { Link } from "react-router-dom";
import styles from "./StrategicToolsSection.module.css";

const TOOLS = [
  {
    id: "cartographie",
    title: "Cartographie des politiques publiques",
    description: "Visualisez les politiques sur des cartes interactives et dynamiques.",
    to: "/outils/cartographie",
    visual: (
      <svg viewBox="0 0 120 100" fill="none" aria-hidden="true" className={styles.visualSvg}>
        <path d="M58 50 H42 M58 50 H74" stroke="#cbd5e1" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M42 50 V36 H28" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M42 50 V62 H26" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M74 50 V34 H88" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M74 50 V64 H90" stroke="#cbd5e1" strokeWidth="1.2" strokeLinecap="round" />
        <rect x="48" y="44" width="20" height="12" rx="3" fill="#18181b" />
        <rect x="18" y="30" width="22" height="9" rx="2.5" fill="#ecfdf5" stroke="#065f46" strokeWidth="1" />
        <rect x="14" y="58" width="26" height="9" rx="2.5" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1" />
        <rect x="82" y="28" width="24" height="9" rx="2.5" fill="#ecfdf5" stroke="#065f46" strokeWidth="1" />
        <rect x="86" y="60" width="22" height="9" rx="2.5" fill="#f8fafc" stroke="#e2e8f0" strokeWidth="1" />
      </svg>
    ),
  },
  {
    id: "interdependances",
    title: "Analyse des interdépendances",
    description: "Comprenez les liens entre les politiques et leurs effets croisés.",
    to: "/outils/interdependences",
    visual: (
      <div className={styles.linkSkeleton} aria-hidden="true">
        <span className={`${styles.linkSkeletonBar} ${styles.linkSkeletonBarGreen}`} />
        <span className={`${styles.linkSkeletonBar} ${styles.linkSkeletonBarGray}`} />
        <span className={styles.linkSkeletonRow}>
          <span className={styles.linkSkeletonDot} />
          <span className={`${styles.linkSkeletonBar} ${styles.linkSkeletonBarRed}`} />
        </span>
      </div>
    ),
  },
  {
    id: "parties-prenantes",
    title: "Matrice des parties prenantes",
    description: "Identifiez les acteurs clés et analysez leur influence et interactions.",
    to: "/outils/matrice",
    visual: (
      <svg viewBox="0 0 120 100" fill="none" aria-hidden="true" className={styles.visualSvg}>
        <circle cx="60" cy="50" r="34" stroke="#f1f5f9" strokeWidth="5" />
        <circle cx="60" cy="50" r="26" stroke="#93c5fd" strokeWidth="5" />
        <circle cx="60" cy="50" r="18" stroke="#3b82f6" strokeWidth="5" />
        <circle cx="60" cy="50" r="10" stroke="#1e40af" strokeWidth="5" />
        <circle cx="60" cy="50" r="7" fill="#0f172a" />
      </svg>
    ),
  },
  {
    id: "matrice-risques",
    title: "Matrice d'analyse des risques",
    description: "Évaluez les risques, priorisez les actions et anticipez les impacts.",
    to: "/outils/matrice-risques",
    visual: (
      <svg viewBox="0 0 120 100" fill="none" aria-hidden="true" className={styles.visualSvg}>
        <defs>
          <linearGradient id="riskHeat" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#174b8e" />
            <stop offset="25%" stopColor="#1494a6" />
            <stop offset="50%" stopColor="#22c55e" />
            <stop offset="75%" stopColor="#ea580c" />
            <stop offset="100%" stopColor="#dc2626" />
          </linearGradient>
        </defs>
        <rect x="24" y="18" width="72" height="64" rx="6" fill="url(#riskHeat)" opacity="0.92" />
        {[0, 1, 2, 3, 4].map((i) => (
          <line
            key={`h-${i}`}
            x1="24"
            y1={18 + i * 16}
            x2="96"
            y2={18 + i * 16}
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="0.8"
          />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <line
            key={`v-${i}`}
            x1={24 + i * 18}
            y1="18"
            x2={24 + i * 18}
            y2="82"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="0.8"
          />
        ))}
        <circle cx="42" cy="66" r="3.5" fill="#fff" stroke="#0f172a" strokeWidth="1" />
        <circle cx="60" cy="50" r="3.5" fill="#fff" stroke="#0f172a" strokeWidth="1" />
        <circle cx="78" cy="34" r="3.5" fill="#fff" stroke="#0f172a" strokeWidth="1" />
        <circle cx="51" cy="42" r="3" fill="#fff" stroke="#0f172a" strokeWidth="1" />
      </svg>
    ),
  },
];

export default function StrategicToolsSection({ content }) {
  const subtitle = content?.subtitle || "Outils stratégiques";
  const title = content?.title || "Des outils avancés pour aller plus loin";
  const lead =
    content?.description ||
    "Exploitez la puissance des données et des outils intelligents pour analyser, simuler et piloter l'impact de vos politiques publiques.";
  const cards = (content?.cards?.length ? content.cards : TOOLS).slice(0, 4).map((tool, index) => ({
    ...TOOLS[index],
    ...tool,
    visual: TOOLS.find((t) => t.id === tool.id || t.id === tool.visual)?.visual || TOOLS[index]?.visual,
  }));

  return (
    <section className={styles.section} aria-labelledby="strategic-tools-title">
      <div className={styles.inner}>
        <div className={styles.intro}>
          <p className={styles.kicker}>{subtitle}</p>
          <h2 id="strategic-tools-title" className={styles.title}>
            {title}
          </h2>
          <p className={styles.lead}>{lead}</p>
        </div>

        <div className={styles.cards}>
          {cards.map((tool) => (
            <article key={tool.id} className={styles.card}>
              <div className={styles.visual}>{tool.visual}</div>
              <h3 className={styles.cardTitle}>{tool.title}</h3>
              <p className={styles.cardDesc}>{tool.description}</p>
              <Link to={tool.to || tool.href || "#"} className={styles.discover}>
                Découvrir
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
