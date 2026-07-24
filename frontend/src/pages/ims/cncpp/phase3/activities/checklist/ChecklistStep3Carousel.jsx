import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CHECKLIST_STEP3_SLIDES, CHECKLIST_STEP3_SLIDES_TITLE } from "./checklistStep3Data";
import ChecklistEvalPage1 from "./ChecklistEvalPage1";
import ChecklistEvalPage2 from "./ChecklistEvalPage2";
import ChecklistEvalPage3 from "./ChecklistEvalPage3";

const SLIDE_COMPONENTS = [ChecklistEvalPage1, ChecklistEvalPage2, ChecklistEvalPage3];
const TOTAL_SLIDES = SLIDE_COMPONENTS.length;

export default function ChecklistStep3Carousel() {
  const [index, setIndex] = useState(0);
  const viewportRef = useRef(null);
  const slideRefs = useRef([]);

  const goTo = useCallback((nextIndex) => {
    setIndex(Math.max(0, Math.min(TOTAL_SLIDES - 1, nextIndex)));
  }, []);

  const goPrev = () => goTo(index - 1);
  const goNext = () => goTo(index + 1);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(index - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(index + 1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [index, goTo]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const slide = slideRefs.current[index];
    if (!viewport || !slide) return;

    const syncHeight = () => {
      viewport.style.height = `${slide.offsetHeight}px`;
    };

    syncHeight();

    const observer = new ResizeObserver(syncHeight);
    observer.observe(slide);
    return () => observer.disconnect();
  }, [index]);

  const progressPct = ((index + 1) / TOTAL_SLIDES) * 100;
  const isFirst = index === 0;
  const isLast = index === TOTAL_SLIDES - 1;

  return (
    <section
      className="checklist-step3-carousel"
      aria-roledescription="carousel"
      aria-label={CHECKLIST_STEP3_SLIDES_TITLE}
    >
      <div className="checklist-step3-carousel-meta">
        <p className="checklist-step3-carousel-counter" aria-live="polite">
          Diapositive{" "}
          <strong>
            {index + 1} / {TOTAL_SLIDES}
          </strong>
        </p>
        <div
          className="checklist-step3-carousel-progress"
          role="progressbar"
          aria-valuenow={index + 1}
          aria-valuemin={1}
          aria-valuemax={TOTAL_SLIDES}
          aria-label="Progression dans la fiche"
        >
          <div
            className="checklist-step3-carousel-progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="checklist-step3-carousel-tabs" role="tablist" aria-label="Pages de la fiche">
        {CHECKLIST_STEP3_SLIDES.map((slide, slideIndex) => {
          const isActive = slideIndex === index;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              id={`checklist-slide-tab-${slide.id}`}
              aria-selected={isActive}
              aria-controls={`checklist-slide-panel-${slide.id}`}
              tabIndex={isActive ? 0 : -1}
              className={`checklist-step3-carousel-tab${isActive ? " checklist-step3-carousel-tab--active" : ""}`}
              onClick={() => goTo(slideIndex)}
            >
              <span className="checklist-step3-carousel-tab-num">{slide.id}</span>
              <span className="checklist-step3-carousel-tab-label">{slide.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="checklist-step3-carousel-viewport" ref={viewportRef}>
        <div
          className="checklist-step3-carousel-track"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {SLIDE_COMPONENTS.map((SlideComponent, slideIndex) => {
            const slide = CHECKLIST_STEP3_SLIDES[slideIndex];
            const isActive = slideIndex === index;
            return (
              <div
                key={slide.id}
                id={`checklist-slide-panel-${slide.id}`}
                role="tabpanel"
                aria-labelledby={`checklist-slide-tab-${slide.id}`}
                aria-hidden={!isActive}
                tabIndex={isActive ? 0 : -1}
                className="checklist-step3-carousel-slide"
                ref={(el) => {
                  slideRefs.current[slideIndex] = el;
                }}
              >
                <SlideComponent />
              </div>
            );
          })}
        </div>

        <button
          type="button"
          className="checklist-step3-carousel-arrow checklist-step3-carousel-arrow--prev"
          onClick={goPrev}
          disabled={isFirst}
          aria-label="Diapositive précédente"
        >
          <ChevronLeft size={22} strokeWidth={2.5} />
        </button>
        <button
          type="button"
          className="checklist-step3-carousel-arrow checklist-step3-carousel-arrow--next"
          onClick={goNext}
          disabled={isLast}
          aria-label="Diapositive suivante"
        >
          <ChevronRight size={22} strokeWidth={2.5} />
        </button>
      </div>

      <div className="checklist-step3-carousel-footer">
        <button
          type="button"
          className="checklist-step3-carousel-btn checklist-step3-carousel-btn--prev"
          onClick={goPrev}
          disabled={isFirst}
        >
          <ChevronLeft size={16} strokeWidth={2.5} />
          Précédent
        </button>

        <div className="checklist-step3-carousel-dots" role="group" aria-label="Aller à une diapositive">
          {CHECKLIST_STEP3_SLIDES.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              className={`checklist-step3-carousel-dot${slideIndex === index ? " checklist-step3-carousel-dot--active" : ""}`}
              onClick={() => goTo(slideIndex)}
              aria-label={`${slide.pageLabel} — ${slide.shortLabel}`}
              aria-current={slideIndex === index ? "true" : undefined}
            />
          ))}
        </div>

        <button
          type="button"
          className="checklist-step3-carousel-btn checklist-step3-carousel-btn--next"
          onClick={goNext}
          disabled={isLast}
        >
          Suivant
          <ChevronRight size={16} strokeWidth={2.5} />
        </button>
      </div>

      <p className="checklist-step3-carousel-hint">
        Parcourez les 3 pages de la fiche à l&apos;aide des onglets, des flèches du clavier ou des boutons ci-dessous.
      </p>
    </section>
  );
}
