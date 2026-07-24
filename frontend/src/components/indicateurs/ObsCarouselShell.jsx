import "./obsCarousel.css";

/**
 * Conteneur carousel — navigation moderne (barre de progression, pastilles, flèches).
 */
export default function ObsCarouselShell({
  page,
  pages,
  onPageChange,
  children,
  className = "",
  variant = "light",
  ariaLabel = "Navigation du carousel",
}) {
  if (pages <= 1) {
    return <div className={`obs-carousel obs-carousel--single ${className}`.trim()}>{children}</div>;
  }

  const goPrev = () => onPageChange(Math.max(0, page - 1));
  const goNext = () => onPageChange(Math.min(pages - 1, page + 1));
  const progress = ((page + 1) / pages) * 100;

  return (
    <div className={`obs-carousel obs-carousel--${variant} ${className}`.trim()}>
      <div className="obs-carousel__viewport" aria-live="polite">
        <div key={page} className="obs-carousel__slide">
          {children}
        </div>
      </div>

      <div className="obs-carousel__controls" role="group" aria-label={ariaLabel}>
        <div className="obs-carousel__progress-track" aria-hidden>
          <div className="obs-carousel__progress-fill" style={{ width: `${progress}%` }} />
        </div>

        <div className="obs-carousel__toolbar">
          <button
            type="button"
            className="obs-carousel__arrow"
            disabled={page === 0}
            onClick={goPrev}
            aria-label="Élément précédent"
          >
            <span className="mat" aria-hidden>
              chevron_left
            </span>
          </button>

          <div className="obs-carousel__dots" role="tablist" aria-label="Pages">
            {Array.from({ length: pages }, (_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                className={`obs-carousel__dot${i === page ? " is-active" : ""}`}
                aria-selected={i === page}
                aria-label={`Page ${i + 1} sur ${pages}`}
                onClick={() => onPageChange(i)}
              />
            ))}
          </div>

          <span className="obs-carousel__counter" aria-hidden>
            <span className="obs-carousel__counter-current">{page + 1}</span>
            <span className="obs-carousel__counter-sep">/</span>
            <span className="obs-carousel__counter-total">{pages}</span>
          </span>

          <button
            type="button"
            className="obs-carousel__arrow"
            disabled={page >= pages - 1}
            onClick={goNext}
            aria-label="Élément suivant"
          >
            <span className="mat" aria-hidden>
              chevron_right
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
