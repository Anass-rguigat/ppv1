import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./DomainesSection.module.css";
import { domainPolicyHref, useHomePortalDomains } from "../useHomePortalDomains";

const VISIBLE_DESKTOP = 5;

function DomainCard({ domain }) {
  const href = domainPolicyHref(domain);
  return (
    <Link to={href} className={styles.card}>
      <span className={styles.iconWrap}>
        <span className="material-symbols-outlined mat" aria-hidden="true">
          {domain.icon || "folder"}
        </span>
      </span>
      <h3 className={styles.cardTitle}>{domain.label}</h3>
      {domain.description ? (
        <p className={styles.cardDesc}>{domain.description}</p>
      ) : null}
      <span className={styles.cardLink}>Explorer →</span>
    </Link>
  );
}

export default function DomainesSection({ content }) {
  const { domains, count, loading } = useHomePortalDomains();
  const carouselRef = useRef(null);
  const isSlider = domains.length > VISIBLE_DESKTOP;
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [activePage, setActivePage] = useState(0);

  const pageCount = Math.max(1, domains.length - VISIBLE_DESKTOP + 1);

  const updateNav = useCallback(() => {
    const el = carouselRef.current;
    if (!el) return;

    if (!isSlider) {
      setCanPrev(false);
      setCanNext(false);
      setActivePage(0);
      return;
    }

    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);

    const card = el.querySelector(`.${styles.card}`);
    if (!card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap || getComputedStyle(el).gap || "16");
    const step = card.getBoundingClientRect().width + gap;
    const page = Math.round(el.scrollLeft / step);
    setActivePage(Math.min(page, pageCount - 1));
  }, [isSlider, pageCount]);

  const scrollByStep = (direction) => {
    const el = carouselRef.current;
    if (!el) return;
    const card = el.querySelector(`.${styles.card}`);
    const gap = parseFloat(getComputedStyle(el).columnGap || getComputedStyle(el).gap || "16");
    const step = card ? card.getBoundingClientRect().width + gap : el.clientWidth * 0.2;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
    window.setTimeout(updateNav, 320);
  };

  const scrollToPage = (pageIndex) => {
    const el = carouselRef.current;
    if (!el) return;
    const card = el.querySelector(`.${styles.card}`);
    const gap = parseFloat(getComputedStyle(el).columnGap || getComputedStyle(el).gap || "16");
    const step = card ? card.getBoundingClientRect().width + gap : 0;
    el.scrollTo({ left: step * pageIndex, behavior: "smooth" });
    window.setTimeout(updateNav, 320);
  };

  useEffect(() => {
    updateNav();
    window.addEventListener("resize", updateNav);
    return () => window.removeEventListener("resize", updateNav);
  }, [updateNav, domains.length]);

  useEffect(() => {
    setCanNext(isSlider);
  }, [isSlider]);

  const domainCountLabel = count > 0 ? count : "…";
  const sectionTitle = content?.title || "Explorer par";
  const sectionAccent = content?.title_accent || "domaine d'action";
  const sectionDescription = (content?.description || "Accédez aux politiques publiques structurées autour des {count} grands domaines prioritaires du Royaume.").replace(
    "{count}",
    domainCountLabel,
  );

  if (!loading && domains.length === 0) {
    return null;
  }

  return (
    <section className={styles.section} aria-labelledby="domains-section-title">
      <div className={styles.inner}>
        <div className={styles.panel}>
          <div className={styles.header}>
            <div className={styles.headerCopy}>
              <h2 id="domains-section-title" className={styles.title}>
                {sectionTitle}{" "}
                <span className={styles.titleAccent}>{sectionAccent}</span>
              </h2>
              <p className={styles.subtitle}>{sectionDescription}</p>
            </div>
            <Link to="/politiques/domaines" className={styles.viewAll}>
              Voir tous les domaines →
            </Link>
          </div>

          <div
            className={`${styles.carouselWrap} ${isSlider ? styles.carouselWrapSlider : ""}`}
            aria-busy={loading || undefined}
          >
            {isSlider && (
              <button
                type="button"
                className={`${styles.navBtn} ${styles.navPrev}`}
                aria-label="Domaines précédents"
                disabled={!canPrev}
                onClick={() => scrollByStep(-1)}
              >
                <ChevronLeft size={20} strokeWidth={2} />
              </button>
            )}

            <div
              ref={carouselRef}
              className={`${styles.carousel} ${!isSlider ? styles.carouselStatic : ""}`}
              onScroll={updateNav}
            >
              {loading
                ? Array.from({ length: Math.min(VISIBLE_DESKTOP, 5) }, (_, i) => (
                    <div key={i} className={`${styles.card} ${styles.cardSkeleton}`} aria-hidden="true">
                      <span className={styles.iconWrap} />
                      <span className={styles.skeletonLine} />
                      <span className={styles.skeletonLineShort} />
                    </div>
                  ))
                : domains.map((domain) => (
                    <DomainCard key={domain.slug} domain={domain} />
                  ))}
            </div>

            {isSlider && (
              <button
                type="button"
                className={`${styles.navBtn} ${styles.navNext}`}
                aria-label="Domaines suivants"
                disabled={!canNext}
                onClick={() => scrollByStep(1)}
              >
                <ChevronRight size={20} strokeWidth={2} />
              </button>
            )}
          </div>

          {isSlider && !loading && (
            <div className={styles.carouselFooter} aria-hidden={pageCount <= 1}>
              <div className={styles.dots}>
                {Array.from({ length: pageCount }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    className={`${styles.dot} ${i === activePage ? styles.dotActive : ""}`}
                    aria-label={`Afficher le groupe de domaines ${i + 1}`}
                    onClick={() => scrollToPage(i)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
