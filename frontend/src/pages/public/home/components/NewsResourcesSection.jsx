import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./NewsResourcesSection.module.css";
import { useHomePortalNews } from "../useHomePortalNews";

const VISIBLE_CARDS = 3;

function NewsCard({ item }) {
  const isExternal = item.resourceType === "link";
  const linkProps = isExternal
    ? { href: item.href, target: "_blank", rel: "noreferrer noopener" }
    : { href: item.href };

  return (
    <article className={styles.card}>
      <img
        src={item.imageUrl}
        alt=""
        className={styles.cardImage}
        draggable={false}
        loading="lazy"
        decoding="async"
      />
      <div className={styles.cardBody}>
        <time className={styles.cardDate} dateTime={item.publishedOn}>
          {item.dateLabel}
        </time>
        <h3 className={styles.cardTitle}>{item.title}</h3>
        <a {...linkProps} className={styles.cardLink}>
          {item.resourceType === "document" ? "Consulter le document" : "Lire la suite"}
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}

export default function NewsResourcesSection({ content }) {
  const { items, loading } = useHomePortalNews();
  const sectionTitle = content?.title || "Actualités & ressources";
  const sectionDescription = content?.description || "Restez informé des dernières nouveautés et publications.";
  const carouselRef = useRef(null);
  const isSlider = items.length > VISIBLE_CARDS;
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateNav = useCallback(() => {
    const el = carouselRef.current;
    if (!el) return;

    if (!isSlider) {
      setCanPrev(false);
      setCanNext(false);
      return;
    }

    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, [isSlider]);

  const scrollByStep = (direction) => {
    const el = carouselRef.current;
    if (!el) return;
    const card = el.querySelector(`.${styles.card}`);
    const gap = parseFloat(getComputedStyle(el).columnGap || getComputedStyle(el).gap || "16");
    const step = card ? card.getBoundingClientRect().width + gap : el.clientWidth / VISIBLE_CARDS;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
    window.setTimeout(updateNav, 320);
  };

  useEffect(() => {
    updateNav();
    window.addEventListener("resize", updateNav);
    return () => window.removeEventListener("resize", updateNav);
  }, [updateNav, items.length]);

  useEffect(() => {
    setCanNext(isSlider);
  }, [isSlider]);

  if (!loading && items.length === 0) {
    return null;
  }

  return (
    <section className={styles.section} aria-labelledby="news-resources-title">
      <div className={styles.inner}>
        <div className={styles.header}>
          <div className={styles.headerCopy}>
            <h2 id="news-resources-title" className={styles.title}>
              {sectionTitle}
            </h2>
            <p className={styles.subtitle}>{sectionDescription}</p>
          </div>

          {isSlider && !loading && (
            <div className={styles.headerNav}>
              <button
                type="button"
                className={styles.navBtn}
                aria-label="Actualités précédentes"
                disabled={!canPrev}
                onClick={() => scrollByStep(-1)}
              >
                <ChevronLeft size={18} strokeWidth={2.2} />
              </button>
              <button
                type="button"
                className={styles.navBtn}
                aria-label="Actualités suivantes"
                disabled={!canNext}
                onClick={() => scrollByStep(1)}
              >
                <ChevronRight size={18} strokeWidth={2.2} />
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className={styles.loading}>Chargement des actualités…</div>
        ) : (
          <div ref={carouselRef} className={styles.carousel} onScroll={updateNav}>
            {items.map((item) => (
              <NewsCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
