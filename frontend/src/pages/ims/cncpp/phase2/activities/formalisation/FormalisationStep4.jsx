import React, { useCallback, useEffect, useRef, useState } from "react";
import { BookMarked, ClipboardList } from "lucide-react";
import PolitiquePubliqueBlock from "../../../phase1/activities/PolitiquePubliqueBlock";
import { EVALUATION_STEP1_STYLES } from "../evaluation/evaluationStep1Styles";
import {
  emptyFormalisationExAnteReponses,
  FORMALISATION_STEP4_PART_POLITIQUE,
  FORMALISATION_STEP4_PART_QUESTIONS,
  FORMALISATION_STEP4_SUBTITLE,
  FORMALISATION_STEP4_TITLE,
} from "./formalisationStep4Data";
import { FORMALISATION_STEP4_STYLES } from "./formalisationStep4Styles";
import FormalisationExAnteQuestionsTable from "./FormalisationExAnteQuestionsTable";

const FORMALISATION_STEP4_DRAFT_KEY = "ims.formalisation.step4.draft";

function loadStep4Draft() {
  try {
    const raw = sessionStorage.getItem(FORMALISATION_STEP4_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveStep4Draft(partial) {
  try {
    const prev = loadStep4Draft() || {};
    sessionStorage.setItem(
      FORMALISATION_STEP4_DRAFT_KEY,
      JSON.stringify({ ...prev, ...partial, savedAt: Date.now() })
    );
  } catch {
    /* ignore */
  }
}

export default function FormalisationStep4() {
  const politiqueRef = useRef(null);
  const partPolitiqueRef = useRef(null);
  const partQuestionsRef = useRef(null);
  const draft = loadStep4Draft();

  const [reponses, setReponses] = useState(() => ({
    ...emptyFormalisationExAnteReponses(),
    ...(draft?.reponses && typeof draft.reponses === "object" ? draft.reponses : {}),
  }));
  const [activePart, setActivePart] = useState("politique");

  const scrollToPart = useCallback((part) => {
    setActivePart(part);
    const el = part === "politique" ? partPolitiqueRef.current : partQuestionsRef.current;
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const onPolitiqueIdChange = useCallback((id) => {
    saveStep4Draft({ politiquePubliqueId: id ?? null });
  }, []);

  useEffect(() => {
    const sections = [
      { key: "politique", el: partPolitiqueRef.current },
      { key: "questions", el: partQuestionsRef.current },
    ].filter((s) => s.el);
    if (!sections.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id === "formalisation-step4-politique") {
          setActivePart("politique");
        } else if (visible[0]?.target?.id === "formalisation-step4-questions") {
          setActivePart("questions");
        }
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.25, 0.5] }
    );

    sections.forEach(({ el }) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const persistReponses = useCallback((next) => {
    setReponses(next);
    saveStep4Draft({ reponses: next });
  }, []);

  return (
    <div className="eval-step1-panel eval-step1-panel--wide formal-step4-panel">
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{FORMALISATION_STEP4_STYLES}</style>
      <style>{`
        .eval-step1-panel--wide { max-width: none; }
        .formal-step4-header {
          margin-bottom: 28px;
        }
        .formal-step4-header .eval-step1-title {
          font-size: 22px;
          line-height: 1.35;
        }
        .formal-step4-subtitle {
          margin: 10px 0 0;
          font-size: 14px;
          color: #475569;
          line-height: 1.55;
          max-width: 900px;
        }
      `}</style>

      <div className="eval-step1-top formal-step4-header">
        <div className="eval-step1-icon" style={{ background: "#eef2ff", color: "#4338ca" }}>
          <ClipboardList size={36} strokeWidth={1.5} />
        </div>
        <div className="eval-step1-title-wrap">
          <h1 className="eval-step1-title">{FORMALISATION_STEP4_TITLE}</h1>
          <p className="formal-step4-subtitle">{FORMALISATION_STEP4_SUBTITLE}</p>
        </div>
      </div>

      <div className="fmt4-guide">
        <aside className="fmt4-rail" aria-label="Navigation du formulaire guidé">
          <span className="fmt4-rail-badge">
            <BookMarked size={12} strokeWidth={2.5} aria-hidden />
            Formulaire guidé
          </span>
          <p className="fmt4-rail-title">Étape 4 — deux parties</p>
          <ul className="fmt4-rail-steps">
            <li>
              <button
                type="button"
                className={`fmt4-rail-step${activePart === "politique" ? " fmt4-rail-step--active" : ""}`}
                onClick={() => scrollToPart("politique")}
              >
                <span className="fmt4-rail-step-num">1</span>
                <span className="fmt4-rail-step-label">{FORMALISATION_STEP4_PART_POLITIQUE}</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className={`fmt4-rail-step${activePart === "questions" ? " fmt4-rail-step--active" : ""}`}
                onClick={() => scrollToPart("questions")}
              >
                <span className="fmt4-rail-step-num">2</span>
                <span className="fmt4-rail-step-label">{FORMALISATION_STEP4_PART_QUESTIONS}</span>
              </button>
            </li>
          </ul>
        </aside>

        <div className="fmt4-main">
          <section
            ref={partPolitiqueRef}
            className="fmt4-part"
            id="formalisation-step4-politique"
            onFocus={() => setActivePart("politique")}
          >
            <div className="fmt4-part-head">
              <span className="fmt4-part-num">1</span>
              <h2 className="fmt4-part-title">{FORMALISATION_STEP4_PART_POLITIQUE}</h2>
            </div>
            <PolitiquePubliqueBlock
              ref={politiqueRef}
              layout="problematiques"
              sectionClassName="eval-note-form-block"
              idPrefix="formalisation-step4"
              initialPolitiquePubliqueId={draft?.politiquePubliqueId ?? null}
              onPolitiqueIdChange={onPolitiqueIdChange}
            />
          </section>

          <section
            ref={partQuestionsRef}
            className="fmt4-part"
            id="formalisation-step4-questions"
            onFocus={() => setActivePart("questions")}
          >
            <div className="fmt4-part-head">
              <span className="fmt4-part-num">2</span>
              <h2 className="fmt4-part-title">{FORMALISATION_STEP4_PART_QUESTIONS}</h2>
            </div>
            <FormalisationExAnteQuestionsTable
              reponses={reponses}
              onReponsesChange={persistReponses}
            />
          </section>
        </div>
      </div>
    </div>
  );
}
