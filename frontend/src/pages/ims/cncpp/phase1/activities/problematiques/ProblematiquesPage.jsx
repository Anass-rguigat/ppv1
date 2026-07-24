import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Save, Target } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { canWriteCncppForm, useCncppFormNav } from "../../../../../../ims/cncppFormNav";
import { getPhase1Submission } from "../../../../../../ims/phase1Api";
import PolitiquePubliqueBlock from "../PolitiquePubliqueBlock";
import { emptyProblematiquesContenu } from "../policyMetaConstants";
import {
  BRIDGE_ACTIVITY,
  BRIDGE_ACTIVITY_FORM_PATH,
  BRIDGE_VERIFICATION_ROUTE,
  loadValidationBridge,
  mergeProblematiquesIntoNote,
  normalizePhase1PolitiqueId,
  pickProblematiquesContenu,
  readStandaloneProblematiquesDraft,
  saveValidationBridge,
  stableProblematiquesPayloadSignature,
  submissionIdFromCadrageContext,
  isProblematiquesContenuEffectivelyEmpty,
  PHASE1_EMPTY_FORM_TOAST,
  VERIFICATION_MODE_STANDALONE_PROBLEMATIQUES,
  writeStandaloneProblematiquesDraft,
} from "../validationProblematiquesBridge";
import ProblematiquesFormStep from "./ProblematiquesFormStep";

export default function ProblematiquesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useCncppFormNav();
  const formRef = useRef(null);
  const politiqueRef = useRef(null);
  const existingSubmissionIdRef = useRef(null);
  const saveBaselineSigRef = useRef(null);
  const [saving, setSaving] = useState(false);
  const [contenuSeed, setContenuSeed] = useState(null);
  const [contenuKey, setContenuKey] = useState("standalone");
  const [existingDetail, setExistingDetail] = useState(null);
  const canWriteForm = canWriteCncppForm(user, existingDetail);

  const bridge = useMemo(() => loadValidationBridge(), [location.key]);
  const fromValidation = Boolean(
    bridge?.targetActivity === BRIDGE_ACTIVITY.PROBLEMATIQUES &&
      (location.state?.fromValidation || bridge?.returnTo)
  );
  const returnTo = bridge?.returnTo ?? null;

  const bridgePolitiqueId = useMemo(() => {
    const raw = bridge?.politiquePubliqueId ?? bridge?.validationPayload?.politiquePubliqueId;
    if (raw === undefined || raw === null || raw === "") return null;
    const n = Number(raw);
    return Number.isNaN(n) ? null : n;
  }, [bridge]);

  useEffect(() => {
    if (!fromValidation || !bridge?.validationPayload) return;
    const vp = bridge.validationPayload;
    const note = vp.noteCadrage ?? (Array.isArray(vp.notesCadrage) ? vp.notesCadrage[0] : null);
    if (note && typeof note === "object") {
      const merged = { ...emptyProblematiquesContenu(), ...pickProblematiquesContenu(note) };
      setContenuSeed(merged);
      setContenuKey(`bridge-${location.key}`);
      const pidRaw = bridge.politiquePubliqueId ?? bridge.validationPayload?.politiquePubliqueId;
      queueMicrotask(() => {
        saveBaselineSigRef.current = stableProblematiquesPayloadSignature(merged, pidRaw);
      });
    }
  }, [fromValidation, bridge?.validationPayload, location.key, bridge?.politiquePubliqueId]);

  const handleBack = () => {
    if (returnTo) {
      navigate(returnTo, { state: bridge?.returnState ?? { step: 3 } });
      return;
    }
    navigate("/ims/cncpp/phase1");
  };

  const onPolitiqueIdChange = useCallback((id) => {
    if (id == null) {
      existingSubmissionIdRef.current = null;
      setExistingDetail(null);
      setContenuSeed(emptyProblematiquesContenu());
      setContenuKey(`reset-${Date.now()}`);
    }
  }, []);

  const onPolitiqueContext = useCallback(
    (data) => {
      if (data == null) {
        existingSubmissionIdRef.current = null;
        setExistingDetail(null);
        setContenuSeed(emptyProblematiquesContenu());
        setContenuKey(`reset-${Date.now()}`);
        return;
      }
      const ctxPid = data?.politique?.id;
      const draft =
        !fromValidation && ctxPid != null && !Number.isNaN(Number(ctxPid))
          ? readStandaloneProblematiquesDraft(ctxPid)
          : null;

      const sidFromCtx = submissionIdFromCadrageContext(data, "problematiques");
      if (draft?.existingSubmissionId != null && !Number.isNaN(Number(draft.existingSubmissionId))) {
        existingSubmissionIdRef.current = Number(draft.existingSubmissionId);
      } else {
        existingSubmissionIdRef.current = sidFromCtx;
      }

      const sid = existingSubmissionIdRef.current;
      if (sid == null) {
        setExistingDetail(null);
      } else {
        getPhase1Submission("problematiques", sid)
          .then(setExistingDetail)
          .catch(() => setExistingDetail(null));
      }

      const raw = data?.submissions?.problematiques?.payload?.contenu;
      const serverMerged = {
        ...emptyProblematiquesContenu(),
        ...pickProblematiquesContenu(raw && typeof raw === "object" ? raw : {}),
      };
      const merged =
        draft?.contenu && typeof draft.contenu === "object"
          ? { ...emptyProblematiquesContenu(), ...pickProblematiquesContenu(draft.contenu) }
          : serverMerged;

      setContenuSeed(merged);
      setContenuKey(`ctx-${Date.now()}`);
      requestAnimationFrame(() => {
        saveBaselineSigRef.current = stableProblematiquesPayloadSignature(
          serverMerged,
          politiqueRef.current?.getPolitiquePubliqueId?.()
        );
      });
    },
    [fromValidation]
  );

  const handleSave = async () => {
    const payload = formRef.current?.getPayload?.();
    if (!payload) {
      toast.error("Formulaire indisponible");
      return;
    }
    if (isProblematiquesContenuEffectivelyEmpty(payload.contenu)) {
      toast.error(PHASE1_EMPTY_FORM_TOAST.problematiques);
      return;
    }

    if (fromValidation && returnTo && bridge) {
      let pid =
        politiqueRef.current?.getPolitiquePubliqueId?.() ??
        bridge.politiquePubliqueId ??
        bridge.validationPayload?.politiquePubliqueId;
      try {
        pid = (await politiqueRef.current?.ensurePolitiqueLinked?.()) ?? pid;
      } catch (e) {
        if (e?.message !== "policy") toast.error(e.message || "Politique publique requise");
        return;
      }
      setSaving(true);
      try {
        const prevNote =
          bridge.validationPayload?.noteCadrage ??
          bridge.validationPayload?.notesCadrage?.[0] ??
          {};
        const prevPid = normalizePhase1PolitiqueId(
          bridge.politiquePubliqueId ?? bridge.validationPayload?.politiquePubliqueId
        );
        const nextPid = normalizePhase1PolitiqueId(pid);
        if (
          stableProblematiquesPayloadSignature(pickProblematiquesContenu(prevNote), prevPid) ===
          stableProblematiquesPayloadSignature(pickProblematiquesContenu(payload.contenu), nextPid)
        ) {
          navigate(BRIDGE_VERIFICATION_ROUTE, {
            state: {
              activity: BRIDGE_ACTIVITY.PROBLEMATIQUES,
              validationPayload: bridge.validationPayload,
              returnTo,
              returnState: bridge.returnState ?? { step: 3 },
              formPath: BRIDGE_ACTIVITY_FORM_PATH[BRIDGE_ACTIVITY.PROBLEMATIQUES],
            },
          });
          return;
        }
        const noteMerged = mergeProblematiquesIntoNote(prevNote, payload.contenu);
        const validationPayload = {
          ...bridge.validationPayload,
          noteCadrage: noteMerged,
          notesCadrage: [noteMerged],
          politiquePubliqueId: pid ?? bridge.validationPayload?.politiquePubliqueId,
        };
        saveValidationBridge({
          ...bridge,
          targetActivity: BRIDGE_ACTIVITY.PROBLEMATIQUES,
          politiquePubliqueId: pid ?? bridge.politiquePubliqueId,
          validationPayload,
        });
        toast.success("Enregistré — vérifiez votre saisie avant de poursuivre le cadrage");
        navigate(BRIDGE_VERIFICATION_ROUTE, {
          state: {
            activity: BRIDGE_ACTIVITY.PROBLEMATIQUES,
            validationPayload,
            returnTo,
            returnState: bridge.returnState ?? { step: 3 },
            formPath: BRIDGE_ACTIVITY_FORM_PATH[BRIDGE_ACTIVITY.PROBLEMATIQUES],
          },
        });
      } catch (e) {
        toast.error(e.message || "Enregistrement impossible");
      } finally {
        setSaving(false);
      }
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
      const sid = existingSubmissionIdRef.current;
      const curSig = stableProblematiquesPayloadSignature(payload.contenu, pid);
      if (sid != null && !Number.isNaN(Number(sid)) && saveBaselineSigRef.current != null) {
        if (curSig === saveBaselineSigRef.current) {
          navigate("/ims/cncpp/phase1");
          return;
        }
      }
      const picked = pickProblematiquesContenu(payload.contenu);
      const noteForVerify = { ...picked };
      const validationPayload = {
        noteCadrage: noteForVerify,
        notesCadrage: [noteForVerify],
        politiquePubliqueId: pid,
      };
      writeStandaloneProblematiquesDraft(pid, {
        contenu: picked,
        existingSubmissionId: sid,
      });
      toast.message("Vérifiez le récapitulatif avant l'enregistrement définitif.");
      navigate(BRIDGE_VERIFICATION_ROUTE, {
        state: {
          activity: BRIDGE_ACTIVITY.PROBLEMATIQUES,
          verificationMode: VERIFICATION_MODE_STANDALONE_PROBLEMATIQUES,
          validationPayload,
          standaloneProblematiques: { existingSubmissionId: sid },
          formPath: BRIDGE_ACTIVITY_FORM_PATH[BRIDGE_ACTIVITY.PROBLEMATIQUES],
          returnAfterSave: "/ims/cncpp/phase1",
        },
      });
    } catch (e) {
      toast.error(e.message || "Enregistrement impossible (API / session ?)");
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
        .prob-page-inner {
          max-width: 960px;
          margin: 0 auto;
          width: 100%;
        }
        .prob-page-header {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 32px;
        }
        .prob-page-icon {
          width: 80px;
          height: 80px;
          background: #eaf4eb;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .prob-page-title {
          font-size: 26px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 8px;
        }
        .prob-page-subtitle {
          font-size: 14px;
          color: #475569;
          line-height: 1.5;
          margin: 0;
          max-width: 800px;
        }
        .prob-page-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 6px;
          background: #fff;
          border: 1px solid #cbd5e1;
          color: #0f172a;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          margin-top: 4px;
          flex-shrink: 0;
        }
        .prob-page-back:hover { background: #f8fafc; }
        .prob-page-step-badge {
          display: inline-block;
          font-size: 12px;
          font-weight: 700;
          color: #00402f;
          background: #eaf4eb;
          padding: 4px 10px;
          border-radius: 6px;
          margin-bottom: 10px;
        }
        .prob-return-banner {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-left: 4px solid #16a34a;
          border-radius: 8px;
          padding: 14px 18px;
          margin-bottom: 24px;
          font-size: 13px;
          color: #166534;
          line-height: 1.5;
        }
        .prob-page-footer {
          position: fixed;
          bottom: 0;
          left: var(--gov-sidebar-w, 280px);
          right: 0;
          background: #fff;
          border-top: 1px solid #e2e8f0;
          padding: 20px 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.05);
          z-index: 1000;
          transition: left var(--gov-transition, 300ms);
        }
        :global(.gov-collapsed) .prob-page-footer {
          left: var(--gov-sidebar-collapsed-w, 72px);
        }
        .prob-footer-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          border: none;
          transition: all 0.2s;
        }
        .prob-footer-btn.back {
          background: #f1f5f9;
          color: #475569;
        }
        .prob-footer-btn.back:hover {
          background: #e2e8f0;
        }
        .prob-footer-btn.save {
          background: #00402f;
          color: #fff;
        }
        .prob-footer-btn.save:hover { background: #064e3b; }
        .prob-footer-btn:disabled { opacity: 0.6; cursor: not-allowed; }
      `}</style>

      <header className="prob-page-header">
        <div className="prob-page-icon">
          <Target size={32} strokeWidth={2.5} color="#00402f" />
        </div>
        <div style={{ flex: 1 }}>
          <span className="prob-page-step-badge">Étape 1.1.1</span>
          <h1 className="prob-page-title">Délimitation et analyse des problématiques</h1>
          <p className="prob-page-subtitle">
            Identification et précision des problématiques principales, des enjeux associés et des objectifs de la
            politique publique.
          </p>
        </div>
        <button type="button" className="prob-page-back" onClick={handleBack}>
          <ArrowLeft size={16} />
          {fromValidation ? "Retour au cadrage" : "Retour"}
        </button>
      </header>

      <div className="prob-page-inner">
        {fromValidation ? (
          <p className="prob-return-banner">
            Complétez les sections du formulaire problématiques pour la note de cadrage. La politique est celle choisie à
            l&apos;étape 3 ; elle n&apos;est pas modifiable ici.
          </p>
        ) : null}
        <PolitiquePubliqueBlock
          ref={politiqueRef}
          layout="problematiques"
          sectionClassName="prob-form-block"
          idPrefix="problematiques"
          readOnly={Boolean(fromValidation)}
          initialPolitiquePubliqueId={fromValidation ? bridgePolitiqueId : null}
          onPolitiqueIdChange={onPolitiqueIdChange}
          onContextLoaded={onPolitiqueContext}
        />
        <ProblematiquesFormStep
          ref={formRef}
          initialContenu={contenuSeed ?? undefined}
          initialDataKey={contenuKey}
          readOnly={!canWriteForm}
        />
      </div>

      <footer className="prob-page-footer">
        <button type="button" className="prob-footer-btn back" onClick={handleBack}>
          <ArrowLeft size={16} />
          {fromValidation ? "Retour au cadrage (sans enregistrer)" : "Retour au Phase 1"}
        </button>
        {canWriteForm ? (
          <button type="button" className="prob-footer-btn save" disabled={saving} onClick={handleSave}>
            {saving ? (
              <>Enregistrement…</>
            ) : (
              <>
                <Save size={16} />
                {fromValidation ? "Enregistrer et reprendre le cadrage" : "Vérifier avant enregistrement"}
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            className="prob-footer-btn save"
            onClick={() => {
              if (fromValidation) {
                navigate(returnTo || "/ims/cncpp/phase1/validation", {
                  state: bridge?.returnState ?? { step: 3 },
                });
                return;
              }
              navigate("/ims/cncpp/phase1/problematiques-et-objectifs/list");
            }}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        )}
      </footer>
    </div>
  );
}
