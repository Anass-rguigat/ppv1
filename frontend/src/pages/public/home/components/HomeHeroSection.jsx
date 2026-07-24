import styles from "./HomeHeroSection.module.css";
import heroImage from "../../../../assets/hero.webp";
import { resolvePortalAssetUrl } from "../../../../ims/usePortalPageContent";

const IconArrowRight = () => (
  <svg className={styles.btnIconSvg} width="16" height="16" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

const IconGrid = () => (
  <svg className={styles.btnIconSvg} width="16" height="16" viewBox="0 0 24 24" fill="none"
       stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
  </svg>
);

const ICONS = {
  discover: IconArrowRight,
  explore: IconGrid,
};

const FALLBACK_LINES = [
  "L'Observatoire",
  "des Politiques Publiques",
  "du Royaume du Maroc",
];

export default function HomeHeroSection({ content }) {
  const hero = content?.hero || {};
  const titleLines = hero.title_lines?.length ? hero.title_lines : FALLBACK_LINES;
  const description =
    hero.description ||
    "Une plateforme intelligente pour explorer, analyser et piloter les politiques publiques grâce à des données fiables, des outils avancés et une collaboration efficace.";
  const buttons = (hero.buttons || []).slice(0, 2);
  const bgSrc = resolvePortalAssetUrl(hero.background_image) || heroImage;

  return (
    <section className={styles.heroWrap}>
      <img
        className={styles.heroImg}
        src={bgSrc}
        alt=""
        aria-hidden="true"
        width={1693}
        height={929}
        decoding="async"
        fetchPriority="high"
      />

      <div className={styles.heroBody}>
        <h1 className={styles.heroTitle}>
          {titleLines.map((line, index) => (
            <span
              key={`${line}-${index}`}
              className={`${styles.titleLine} ${
                index === 1 ? styles.titleAccent : index === 2 ? styles.titleSub : ""
              }`}
            >
              {line}
            </span>
          ))}
        </h1>

        <p className={styles.heroSub}>{description}</p>

        <div className={styles.heroCta} role="group" aria-label="Actions principales">
          {buttons.map((btn, index) => {
            const Icon = ICONS[index === 0 ? "discover" : "explore"] || IconArrowRight;
            return (
              <a
                key={btn.label || index}
                href={btn.href || "#"}
                className={index === 0 ? styles.btnPrimary : styles.btnSecondary}
              >
                <span className={styles.btnLabel}>{btn.label}</span>
                <Icon />
              </a>
            );
          })}
        </div>
      </div>

      <div className={styles.heroBottomFade} aria-hidden="true" />
    </section>
  );
}
