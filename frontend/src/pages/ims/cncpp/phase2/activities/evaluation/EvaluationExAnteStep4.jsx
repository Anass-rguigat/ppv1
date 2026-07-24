import React, { forwardRef, useCallback, useImperativeHandle, useRef, useState } from "react";
import { FileEdit } from "lucide-react";
import { getPolitiqueCadrageContext } from "../../../../../../ims/phase1Api";
import { getPhase2EvaluationNote } from "../../../../../../ims/phase2Api";
import PolitiquePubliqueBlock from "../../../phase1/activities/PolitiquePubliqueBlock";
import { EVALUATION_STEP1_STYLES } from "./evaluationStep1Styles";
import { EVALUATION_STEP4_STYLES } from "./evaluationStep4Styles";
import {
  EVALUATION_STEP4_PART_NOTE_TITLE,
  EVALUATION_STEP4_PART_POLITIQUE_TITLE,
  EVALUATION_STEP4_TITLE,
} from "./evaluationStep4Data";
import {
  pickEvaluationNoteContenu,
  readStandaloneEvaluationNoteDraft,
} from "./evaluationElaborationBridge";
import EvaluationNoteForm from "./EvaluationNoteForm";

const EvaluationExAnteStep4 = forwardRef(function EvaluationExAnteStep4(
  { readOnly = false, onExistingDetailChange },
  ref
) {
  const politiqueRef = useRef(null);
  const formRef = useRef(null);
  const existingSubmissionIdRef = useRef(null);
  const [contenuSeed, setContenuSeed] = useState(null);
  const [contenuKey, setContenuKey] = useState("new");

  const resolveDetail = useCallback(
    async (sid, fallbackSub) => {
      if (sid == null) {
        onExistingDetailChange?.(null);
        return;
      }
      try {
        const detail = await getPhase2EvaluationNote(sid);
        onExistingDetailChange?.(detail);
      } catch {
        onExistingDetailChange?.(fallbackSub ?? null);
      }
    },
    [onExistingDetailChange]
  );

  const onPolitiqueIdChange = useCallback(
    (id) => {
      if (id == null) {
        existingSubmissionIdRef.current = null;
        onExistingDetailChange?.(null);
        setContenuSeed(null);
        setContenuKey(`reset-${Date.now()}`);
        return;
      }

      let cancelled = false;
      (async () => {
        try {
          const ctx = await getPolitiqueCadrageContext(id);
          if (cancelled) return;

          const draft = readStandaloneEvaluationNoteDraft(id);
          if (draft?.contenu) {
            existingSubmissionIdRef.current = draft.existingSubmissionId ?? null;
            if (!cancelled) await resolveDetail(draft.existingSubmissionId, null);
            setContenuSeed(pickEvaluationNoteContenu(draft.contenu));
            setContenuKey(`draft-${id}`);
            return;
          }

          const sub = ctx?.submissions?.evaluationNote;
          if (sub?.id != null) {
            existingSubmissionIdRef.current = sub.id;
            if (!cancelled) await resolveDetail(sub.id, sub);
            const c = sub.payload?.contenu;
            if (c && typeof c === "object") {
              setContenuSeed(pickEvaluationNoteContenu(c));
              setContenuKey(`ctx-${id}`);
              return;
            }
          }

          existingSubmissionIdRef.current = null;
          onExistingDetailChange?.(null);
          setContenuSeed(null);
          setContenuKey(`empty-${id}`);
        } catch {
          /* ignore */
        }
      })();

      return () => {
        cancelled = true;
      };
    },
    [onExistingDetailChange, resolveDetail]
  );

  useImperativeHandle(ref, () => ({
    getPolitiqueRef: () => politiqueRef,
    getFormRef: () => formRef,
    getPayload: () => formRef.current?.getPayload?.(),
    ensurePolitiqueLinked: () => politiqueRef.current?.ensurePolitiqueLinked?.(),
    getPolitiquePubliqueId: () => politiqueRef.current?.getPolitiquePubliqueId?.(),
    getExistingSubmissionId: () => existingSubmissionIdRef.current,
  }));

  return (
    <div className="eval-step4-panel">
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{EVALUATION_STEP4_STYLES}</style>

      <div className="eval-step1-top">
        <div className="eval-step1-icon">
          <FileEdit size={36} strokeWidth={1.5} />
        </div>
        <div className="eval-step1-title-wrap">
          <h1 className="eval-step1-title">{EVALUATION_STEP4_TITLE}</h1>
        </div>
      </div>

      <div className="eval-step4-parts">
        <section>
          <h2 className="eval-step4-part-head">{EVALUATION_STEP4_PART_POLITIQUE_TITLE}</h2>
          <PolitiquePubliqueBlock
            ref={politiqueRef}
            layout="problematiques"
            sectionClassName="eval-note-form-block"
            idPrefix="evaluation-ex-ante"
            readOnly={false}
            onPolitiqueIdChange={onPolitiqueIdChange}
          />
        </section>

        <section>
          <h2 className="eval-step4-part-head">{EVALUATION_STEP4_PART_NOTE_TITLE}</h2>
          <EvaluationNoteForm
            ref={formRef}
            initialContenu={contenuSeed ?? undefined}
            initialDataKey={contenuKey}
            readOnly={readOnly}
          />
        </section>
      </div>
    </div>
  );
});

export default EvaluationExAnteStep4;
