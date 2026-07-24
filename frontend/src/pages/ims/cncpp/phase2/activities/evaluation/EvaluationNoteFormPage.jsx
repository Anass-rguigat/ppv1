import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, FileEdit, Save } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import PolitiquePubliqueBlock from "../../../phase1/activities/PolitiquePubliqueBlock";
import { canWriteCncppForm, useCncppFormNav } from "../../../../../../ims/cncppFormNav";
import { getPolitiqueCadrageContext } from "../../../../../../ims/phase1Api";
import { getPhase2EvaluationNote } from "../../../../../../ims/phase2Api";
import {
  EVALUATION_NOTE_EMPTY_FORM_TOAST,
  EVALUATION_NOTE_VERIFICATION_PATH,
  isEvaluationNoteContenuEffectivelyEmpty,
  readStandaloneEvaluationNoteDraft,
  VERIFICATION_MODE_STANDALONE_EVALUATION_NOTE,
  writeStandaloneEvaluationNoteDraft,
} from "./evaluationElaborationBridge";
import {
  EVALUATION_STEP4_PART_NOTE_TITLE,
  EVALUATION_STEP4_PART_POLITIQUE_TITLE,
  EVALUATION_STEP4_TITLE,
} from "./evaluationStep4Data";
import { EVALUATION_STEP1_STYLES } from "./evaluationStep1Styles";
import { EVALUATION_STEP4_STYLES } from "./evaluationStep4Styles";
import EvaluationNoteForm from "./EvaluationNoteForm";

function fetchEvaluationDetail(sid, setExistingDetail) {
  if (sid == null || Number.isNaN(Number(sid))) {
    setExistingDetail(null);
    return;
  }
  getPhase2EvaluationNote(Number(sid))
    .then(setExistingDetail)
    .catch(() => setExistingDetail(null));
}

export default function EvaluationNoteFormPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useCncppFormNav();
  const politiqueRef = useRef(null);
  const formRef = useRef(null);
  const existingSubmissionIdRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [contenuSeed, setContenuSeed] = useState(null);
  const [contenuKey, setContenuKey] = useState("new");
  const [existingDetail, setExistingDetail] = useState(null);
  const canWriteForm = canWriteCncppForm(user, existingDetail);

  const resumePid = location.state?.resumePolitiquePubliqueId;

  useEffect(() => {
    if (!resumePid) return;
    const draft = readStandaloneEvaluationNoteDraft(resumePid);
    if (draft?.contenu) {
      setContenuSeed(draft.contenu);
      setContenuKey(`resume-${resumePid}`);
    }
    if (draft?.existingSubmissionId != null) {
      existingSubmissionIdRef.current = draft.existingSubmissionId;
      fetchEvaluationDetail(draft.existingSubmissionId, setExistingDetail);
    }
  }, [resumePid, location.key]);

  const onPolitiqueIdChange = useCallback((id) => {
    if (id == null) {
      existingSubmissionIdRef.current = null;
      setExistingDetail(null);
      setContenuSeed(null);
      setContenuKey(`reset-${Date.now()}`);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const ctx = await getPolitiqueCadrageContext(id);
        if (cancelled) return;
        const sub = ctx?.submissions?.evaluationNote;
        if (sub?.id != null) {
          existingSubmissionIdRef.current = sub.id;
          fetchEvaluationDetail(sub.id, setExistingDetail);
          const c = sub.payload?.contenu;
          if (c && typeof c === "object" && !readStandaloneEvaluationNoteDraft(id)?.contenu) {
            setContenuSeed(c);
            setContenuKey(`ctx-${id}`);
          }
        } else {
          existingSubmissionIdRef.current = null;
          setExistingDetail(null);
        }
        const draft = readStandaloneEvaluationNoteDraft(id);
        if (draft?.contenu) {
          setContenuSeed(draft.contenu);
          setContenuKey(`draft-${id}`);
        }
        if (draft?.existingSubmissionId != null) {
          existingSubmissionIdRef.current = draft.existingSubmissionId;
          fetchEvaluationDetail(draft.existingSubmissionId, setExistingDetail);
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleBack = () => {
    navigate("/ims/cncpp/phase2");
  };

  const handleVerify = async () => {
    const payload = formRef.current?.getPayload?.();
    if (!payload?.contenu) {
      toast.error("Formulaire indisponible");
      return;
    }
    if (isEvaluationNoteContenuEffectivelyEmpty(payload.contenu)) {
      toast.error(EVALUATION_NOTE_EMPTY_FORM_TOAST);
      return;
    }

    try {
      await politiqueRef.current?.ensurePolitiqueLinked?.();
    } catch (e) {
      if (e?.message !== "policy") toast.error(e.message || "Politique publique requise");
      return;
    }

    const pid = politiqueRef.current?.getPolitiquePubliqueId?.();
    setSaving(true);
    try {
      const validationPayload = {
        contenu: payload.contenu,
        politiquePubliqueId: pid,
      };
      writeStandaloneEvaluationNoteDraft(pid, {
        contenu: payload.contenu,
        existingSubmissionId: existingSubmissionIdRef.current,
      });
      navigate(EVALUATION_NOTE_VERIFICATION_PATH, {
        state: {
          validationPayload,
          verificationMode: VERIFICATION_MODE_STANDALONE_EVALUATION_NOTE,
          standaloneEvaluationNote: { existingSubmissionId: existingSubmissionIdRef.current },
          returnAfterSave: "/ims/cncpp/phase2/evaluation-note/list",
        },
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="prob-page">
      <style>{`
        .prob-page {
          margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
          padding: 32px 40px 100px;
          background: #ffffff;
          min-height: calc(100vh - 64px);
          font-family: 'Inter', system-ui, sans-serif;
        }
        .prob-page-inner { max-width: 960px; margin: 0 auto; width: 100%; }
        .prob-page-header { display: flex; align-items: flex-start; gap: 20px; margin-bottom: 32px; }
        .prob-page-icon {
          width: 80px; height: 80px; background: #eaf4eb; border-radius: 50%;
          display: flex; align-items: center; justify-content: center; color: #00402f;
        }
        .prob-page-title { font-size: 26px; font-weight: 700; color: #00402f; margin: 0 0 8px; }
        .prob-page-subtitle { font-size: 14px; color: #475569; line-height: 1.5; margin: 0; }
        .prob-page-back {
          display: inline-flex; align-items: center; gap: 8px; padding: 8px 16px;
          border-radius: 6px; background: #fff; border: 1px solid #cbd5e1;
          font-size: 13px; font-weight: 600; cursor: pointer; margin-top: 4px;
        }
        .prob-page-footer {
          position: fixed; bottom: 0; right: 0;
          left: var(--gov-sidebar-w, 280px);
          background: #fff; padding: 20px 40px; border-top: 1px solid #e2e8f0;
          display: flex; justify-content: space-between; z-index: 1000;
        }
        .prob-footer-btn {
          display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px;
          border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; border: none;
        }
        .prob-footer-btn.back { background: #f1f5f9; color: #475569; }
        .prob-footer-btn.save { background: #00402f; color: #fff; }
        .prob-footer-btn:disabled { opacity: 0.6; cursor: not-allowed; }
      `}</style>
      <style>{EVALUATION_STEP1_STYLES}</style>
      <style>{EVALUATION_STEP4_STYLES}</style>

      <header className="prob-page-header">
        <div className="prob-page-icon">
          <FileEdit size={36} strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="prob-page-title">{EVALUATION_STEP4_TITLE}</h1>
          <p className="prob-page-subtitle">
            Complétez la fiche puis vérifiez avant enregistrement. Les champs vides ne sont pas envoyés.
          </p>
        </div>
        <button type="button" className="prob-page-back" onClick={handleBack}>
          <ArrowLeft size={16} />
          Retour
        </button>
      </header>

      <div className="prob-page-inner">
        <section>
          <h2 className="eval-step4-part-head">{EVALUATION_STEP4_PART_POLITIQUE_TITLE}</h2>
          <PolitiquePubliqueBlock
            ref={politiqueRef}
            layout="problematiques"
            sectionClassName="eval-note-form-block"
            idPrefix="evaluation-note"
            readOnly={false}
            initialPolitiquePubliqueId={resumePid ?? null}
            onPolitiqueIdChange={onPolitiqueIdChange}
          />
        </section>

        <section style={{ marginTop: 28 }}>
          <h2 className="eval-step4-part-head">{EVALUATION_STEP4_PART_NOTE_TITLE}</h2>
          <EvaluationNoteForm
            ref={formRef}
            initialContenu={contenuSeed ?? undefined}
            initialDataKey={contenuKey}
            readOnly={!canWriteForm}
          />
        </section>
      </div>

      <footer className="prob-page-footer">
        <button type="button" className="prob-footer-btn back" onClick={handleBack}>
          <ArrowLeft size={16} />
          Retour
        </button>
        {canWriteForm ? (
          <button type="button" className="prob-footer-btn save" disabled={saving} onClick={handleVerify}>
            <Save size={16} />
            {saving ? "Préparation…" : "Vérifier avant enregistrement"}
          </button>
        ) : (
          <button
            type="button"
            className="prob-footer-btn save"
            onClick={() => navigate("/ims/cncpp/phase2/evaluation-note/list")}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        )}
      </footer>
    </div>
  );
}
