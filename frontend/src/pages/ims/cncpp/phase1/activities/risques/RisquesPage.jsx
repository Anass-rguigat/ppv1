import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ShieldAlert, ArrowRight, CheckCircle2, Save } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { canWriteCncppForm, useCncppFormNav } from "../../../../../../ims/cncppFormNav";
import { getPhase1Submission } from "../../../../../../ims/phase1Api";
import {
  BRIDGE_ACTIVITY,
  BRIDGE_ACTIVITY_FORM_PATH,
  BRIDGE_VERIFICATION_ROUTE,
  buildRisquesMatriceFromValidation,
  loadValidationBridge,
  normalizePhase1PolitiqueId,
  saveValidationBridge,
  stablePhase1MatrixPayloadSignature,
  isPhase1MatrixPayloadEffectivelyEmpty,
  PHASE1_EMPTY_FORM_TOAST,
  VERIFICATION_MODE_STANDALONE_MATRIX,
  withPolitiquePubliqueId,
  writeStandaloneMatrixDraft,
} from "../validationProblematiquesBridge";
import PolitiquePubliqueBlock from "../PolitiquePubliqueBlock";
import { usePhase1MatrixPolitiqueBinding } from "../usePhase1MatrixPolitiqueBinding";
import RisquesStep1 from "./RisquesStep1";
import RisquesStep2 from "./RisquesStep2";
import RisquesStep3 from "./RisquesStep3";
import { validateRisquesMatrixOnServer } from "./risquesValidation";

export default function RisquesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, canWrite } = useCncppFormNav();
  const step3Ref = useRef(null);
  const bridge = useMemo(() => loadValidationBridge(), [location.key]);
  const fromValidation = Boolean(
    bridge?.targetActivity === BRIDGE_ACTIVITY.RISQUES && (location.state?.fromValidation || bridge?.returnTo)
  );
  const returnTo = bridge?.returnTo ?? null;
  const [step, setStep] = useState(() => (fromValidation ? 3 : 1));
  const [saving, setSaving] = useState(false);
  const [existingDetail, setExistingDetail] = useState(null);
  const canWriteForm = canWriteCncppForm(user, existingDetail);
  const {
    matrice: standaloneMatrice,
    matriceKey: standaloneMatriceKey,
    politiqueRef,
    existingSubmissionIdRef,
    saveBaselineSigRef,
    onPolitiqueIdChange: onPolitiqueIdChangeStandalone,
    onPolitiqueContext: onPolitiqueContextStandalone,
  } = usePhase1MatrixPolitiqueBinding("risques", { fromValidation });

  const onPolitiqueIdChange = useCallback(
    (id) => {
      onPolitiqueIdChangeStandalone(id);
      if (id == null) setExistingDetail(null);
    },
    [onPolitiqueIdChangeStandalone]
  );

  const onPolitiqueContext = useCallback(
    (data) => {
      onPolitiqueContextStandalone(data);
      const sid = existingSubmissionIdRef.current;
      if (sid == null) {
        setExistingDetail(null);
        return;
      }
      getPhase1Submission("risques", sid)
        .then(setExistingDetail)
        .catch(() => setExistingDetail(null));
    },
    [onPolitiqueContextStandalone, existingSubmissionIdRef]
  );

  const step3Initial = useMemo(() => {
    if (!fromValidation || !bridge?.validationPayload) return null;
    return buildRisquesMatriceFromValidation(bridge.validationPayload);
  }, [bridge, fromValidation]);

  const step3Key = fromValidation ? `bridge-risques-${location.key}` : "standalone";

  const bridgePolitiqueId = useMemo(() => {
    const raw = bridge?.politiquePubliqueId ?? bridge?.validationPayload?.politiquePubliqueId;
    if (raw === undefined || raw === null || raw === "") return null;
    const n = Number(raw);
    return Number.isNaN(n) ? null : n;
  }, [bridge]);

  useEffect(() => {
    const b = loadValidationBridge();
    if (b?.targetActivity === BRIDGE_ACTIVITY.RISQUES && b.returnTo) setStep(3);
  }, [location.key]);

  const handleBack = () => {
    if (fromValidation && returnTo) {
      navigate(returnTo, { state: bridge?.returnState ?? { step: 3 } });
      return;
    }
    if (step > 1) setStep(step - 1);
    else navigate(-1);
  };

  const handleSaveFromValidation = async () => {
    const activityPayload = step3Ref.current?.getPayload?.();
    if (!activityPayload) {
      toast.error("Formulaire indisponible");
      return;
    }
    if (isPhase1MatrixPayloadEffectivelyEmpty("risques", activityPayload)) {
      toast.error(PHASE1_EMPTY_FORM_TOAST.risques);
      return;
    }
    let pid;
    try {
      pid = await politiqueRef.current?.ensurePolitiqueLinked?.();
    } catch (e) {
      if (e?.message !== "policy") toast.error(e.message || "Politique publique requise");
      return;
    }
    const valid = await validateRisquesMatrixOnServer(
      step3Ref,
      withPolitiquePubliqueId(activityPayload, { politiquePubliqueId: pid ?? bridge.validationPayload?.politiquePubliqueId })
    );
    if (!valid) return;
    setSaving(true);
    try {
      const bridgePid = normalizePhase1PolitiqueId(pid ?? bridge.validationPayload?.politiquePubliqueId);
      const baselineSig = stablePhase1MatrixPayloadSignature("risques", step3Initial ?? {}, bridgePid);
      const curSig = stablePhase1MatrixPayloadSignature("risques", activityPayload, bridgePid);
      const unchanged = baselineSig === curSig;

      const validationPayload = {
        ...bridge.validationPayload,
        risquesMatrice: activityPayload,
        politiquePubliqueId: pid ?? bridge.validationPayload?.politiquePubliqueId,
      };
      saveValidationBridge({
        ...bridge,
        politiquePubliqueId: pid ?? bridge.politiquePubliqueId,
        validationPayload,
      });
      if (!unchanged) {
        toast.success("Enregistré — vérifiez votre saisie avant de poursuivre le cadrage");
      }
      navigate(BRIDGE_VERIFICATION_ROUTE, {
        state: {
          activity: BRIDGE_ACTIVITY.RISQUES,
          validationPayload,
          returnTo,
          returnState: bridge.returnState ?? { step: 3 },
          formPath: BRIDGE_ACTIVITY_FORM_PATH[BRIDGE_ACTIVITY.RISQUES],
        },
      });
    } catch (e) {
      toast.error(e.message || "Enregistrement impossible");
    } finally {
      setSaving(false);
    }
  };

  const goToStandaloneVerification = async () => {
    const payload = step3Ref.current?.getPayload?.();
    if (!payload) {
      toast.error("Formulaire indisponible");
      return;
    }
    if (isPhase1MatrixPayloadEffectivelyEmpty("risques", payload)) {
      toast.error(PHASE1_EMPTY_FORM_TOAST.risques);
      return;
    }
    let pid;
    try {
      pid = await politiqueRef.current?.ensurePolitiqueLinked?.();
    } catch (e) {
      if (e?.message !== "policy") toast.error(e.message || "Politique publique requise");
      return;
    }
    const valid = await validateRisquesMatrixOnServer(
      step3Ref,
      withPolitiquePubliqueId({ ...payload, politiquePubliqueId: pid ?? undefined }, bridge)
    );
    if (!valid) return;
    setSaving(true);
    try {
      const body = withPolitiquePubliqueId({ ...payload, politiquePubliqueId: pid ?? undefined }, bridge);
      const sid = existingSubmissionIdRef.current;
      const curSig = stablePhase1MatrixPayloadSignature("risques", body, pid);
      if (sid != null && !Number.isNaN(Number(sid)) && saveBaselineSigRef.current != null) {
        if (curSig === saveBaselineSigRef.current) {
          navigate("/ims/cncpp/phase1");
          return;
        }
      }
      const risques = Array.isArray(payload.risques) ? payload.risques : [];
      writeStandaloneMatrixDraft("risques", pid, {
        listPayload: { risques },
        existingSubmissionId: sid,
      });
      toast.message("Vérifiez le récapitulatif avant l'enregistrement définitif.");
      navigate(BRIDGE_VERIFICATION_ROUTE, {
        state: {
          activity: BRIDGE_ACTIVITY.RISQUES,
          verificationMode: VERIFICATION_MODE_STANDALONE_MATRIX,
          validationPayload: {
            risquesMatrice: { risques },
            politiquePubliqueId: pid,
          },
          standaloneMatrix: { existingSubmissionId: sid },
          formPath: BRIDGE_ACTIVITY_FORM_PATH[BRIDGE_ACTIVITY.RISQUES],
          returnAfterSave: "/ims/cncpp/phase1",
        },
      });
    } catch (e) {
      toast.error(e.message || "Impossible d'ouvrir la vérification");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pp-container">
      <style>{`
        .pp-container {
          margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
          padding: 32px 40px;
          background: #ffffff;
          min-height: calc(100vh - 64px);
          font-family: 'Inter', sans-serif;
          color: #1e293b;
          padding-bottom: 40px;
        }

        /* --- HEADER --- */
        .pp-header-container {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 32px;
          padding-bottom: 24px;
          border-bottom: 1px solid #e2e8f0;
        }

        .pp-header-icon {
          width: 80px;
          height: 80px;
          background: #eaf4eb;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .pp-header-content {
          flex: 1;
        }

        .pp-title {
          font-size: 26px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 8px 0;
        }

        .pp-subtitle {
          font-size: 14px;
          color: #475569;
          line-height: 1.5;
          margin: 0;
          max-width: 900px;
        }

        /* --- FIXED PROGRESS BAR --- */
        .stepper-container {
          position: fixed;
          top: var(--gov-header-h, 68px);
          left: var(--gov-sidebar-w, 280px);
          right: 0;
          height: 4px;
          background: #f1f5f9;
          z-index: 1001;
          transition: left var(--gov-transition, 300ms);
        }

        :global(.gov-collapsed) .stepper-container {
          left: var(--gov-sidebar-collapsed-w, 72px);
        }

        .progress-bar {
          height: 100%;
          background: #16a34a;
          transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* --- FOOTER --- */
        .footer-nav {
          position: fixed;
          bottom: 0;
          left: 280px;
          right: 0;
          background: #ffffff;
          border-top: 1px solid #e2e8f0;
          padding: 16px 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          z-index: 100;
          box-shadow: 0 -4px 6px -1px rgba(0, 0, 0, 0.05);
        }

        .btn-footer {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 24px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-footer-back {
          background: #ffffff;
          border: 1px solid #cbd5e1;
          color: #475569;
        }

        .btn-footer-back:hover {
          background: #f8fafc;
        }

        .btn-footer-next {
          background: #00402f;
          color: #ffffff;
          border: none;
        }

        .btn-footer-next:hover {
          background: #064e3b;
        }

        /* --- MODAL --- */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.6);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          backdrop-filter: blur(4px);
        }

        .modal-content {
          background: #ffffff;
          border-radius: 16px;
          padding: 32px;
          max-width: 480px;
          width: 90%;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1);
          text-align: center;
          animation: modalIn 0.3s ease-out;
        }

        @keyframes modalIn {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .modal-icon {
          width: 64px;
          height: 64px;
          background: #dcfce7;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px auto;
        }

        .modal-content h2 {
          font-size: 20px;
          color: #1e293b;
          margin: 0 0 12px 0;
        }

        .modal-content p {
          font-size: 14px;
          color: #475569;
          line-height: 1.6;
          margin: 0 0 32px 0;
        }

        .modal-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .btn-modal-download {
          background: #00402f;
          color: #ffffff;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          transition: background 0.2s;
        }

        .btn-modal-download:hover {
          background: #064e3b;
        }

        .btn-modal-skip {
          background: #ffffff;
          color: #475569;
          border: 1px solid #cbd5e1;
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: background 0.2s;
        }

        .btn-modal-skip:hover {
          background: #f8fafc;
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

        /* ── Responsive : tablette & mobile ───────────────── */
        @media (max-width: 1024px) {
          .pp-container {
            margin: 0 !important;
            padding: 20px 16px max(120px, calc(96px + env(safe-area-inset-bottom))) !important;
            min-width: 0;
            overflow-x: clip;
          }

          .pp-container > .stepper-container {
            position: relative !important;
            top: auto !important;
            left: 0 !important;
            right: auto;
            width: 100%;
          }

          .pp-header-container {
            flex-direction: column;
            align-items: flex-start;
            gap: 14px;
            margin-bottom: 24px;
            padding-bottom: 20px;
          }

          .pp-header-icon {
            width: 56px;
            height: 56px;
          }

          .pp-title {
            font-size: 1.35rem !important;
            line-height: 1.35;
            word-wrap: break-word;
          }

          .pp-subtitle {
            max-width: 100%;
            position: relative;
            z-index: 0;
          }

          .footer-nav {
            left: 0 !important;
            right: 0 !important;
            padding: 16px max(16px, env(safe-area-inset-right)) 16px max(16px, env(safe-area-inset-left));
            padding-bottom: max(16px, env(safe-area-inset-bottom));
          }

          .main-content {
            min-width: 0;
            max-width: 100%;
          }
        }

        @media (max-width: 640px) {
          .pp-container {
            padding: 16px 12px max(200px, calc(168px + env(safe-area-inset-bottom))) !important;
          }

          .pp-title {
            font-size: 1.15rem !important;
          }

          .footer-nav {
            flex-direction: column;
            align-items: stretch;
            gap: 10px;
            height: auto !important;
          }

          .footer-nav .btn-footer {
            width: 100%;
            justify-content: center;
            white-space: normal;
            text-align: center;
            line-height: 1.35;
          }
        }
      `}</style>

      <div className="stepper-container">
        <div className="progress-bar" style={{ width: step === 1 ? '33.33%' : step === 2 ? '66.66%' : '100%' }}></div>
      </div>

      {/* HEADER SECTION */}
      <div className="pp-header-container">
        <div className="pp-header-icon">
          <ShieldAlert size={36} strokeWidth={2} color="#15803d" />
        </div>
        <div className="pp-header-content">
          <h1 className="pp-title" style={{ lineHeight: '1.4' }}>
            {step === 1 
              ? "Il est primordial lors du cadrage d'identifier les risques de différentes natures qui peuvent affecter une politique publique lors de chaque phase de son cycle de vie (1/3)" 
              : step === 2 
                ? "Chaque risque doit faire l'objet d'une cote, fondée sur les risques liés à l'obtention des résultats escomptés et ceux liés à des conséquences négatives non intentionnelles (2/3)"
                : "Risques identifiés et mesures d'atténuation (3/3)"}
          </h1>
          <p className="pp-subtitle">
            {step === 1 
              ? "L'identification des risques permet d'anticiper les obstacles potentiels et de mettre en place des mesures de vigilance adaptées à chaque étape du cycle de vie d'une politique publique." 
              : step === 2 
                ? "La cotation des risques permet de prioriser les actions en se basant sur les risques liés à l'obtention des résultats escomptés ainsi que sur les conséquences négatives non intentionnelles."
                : "Synthèse des lignes saisies : catégories, impact, probabilité et description par risque."}
          </p>
        </div>
      </div>

      <div className="main-content" style={{ paddingBottom: '80px' }}>
        {step === 1 ? (
          <RisquesStep1 />
        ) : step === 2 ? (
          <RisquesStep2 />
        ) : (
          <>
            <div style={{ maxWidth: 960, margin: "0 auto 24px", padding: "0 12px", width: "100%" }}>
              {fromValidation ? (
                <p className="prob-return-banner">
                  Complétez la matrice des risques pour la note de cadrage. La politique est celle choisie à l&apos;étape
                  3 ; elle n&apos;est pas modifiable ici.
                </p>
              ) : null}
              <PolitiquePubliqueBlock
                ref={politiqueRef}
                key={`${step3Key}-pol`}
                idPrefix="risques-pp"
                layout="problematiques"
                sectionClassName="prob-form-block"
                readOnly={Boolean(fromValidation)}
                initialPolitiquePubliqueId={fromValidation ? bridgePolitiqueId : null}
                onPolitiqueIdChange={!fromValidation ? onPolitiqueIdChange : undefined}
                onContextLoaded={!fromValidation ? onPolitiqueContext : undefined}
              />
            </div>
            <RisquesStep3
              ref={step3Ref}
              key={step3Key}
              initialPayloadKey={fromValidation ? step3Key : `standalone-${standaloneMatriceKey}`}
              initialPayload={fromValidation ? step3Initial : standaloneMatrice}
              readOnly={!canWriteForm}
            />
          </>
        )}
      </div>

      <footer className="footer-nav">
        <button type="button" className="btn-footer btn-footer-back" onClick={handleBack}>
          <ArrowLeft size={16} />
          {fromValidation ? "Retour au cadrage" : "Retour"}
        </button>

        {fromValidation && step === 3 ? (
          canWriteForm ? (
            <button
              type="button"
              className="btn-footer btn-footer-next"
              disabled={saving}
              onClick={handleSaveFromValidation}
            >
              <Save size={16} />
              {saving ? "Enregistrement…" : "Enregistrer et reprendre le cadrage"}
            </button>
          ) : (
            <button
              type="button"
              className="btn-footer btn-footer-next"
              onClick={() =>
                navigate(returnTo || "/ims/cncpp/phase1/validation", {
                  state: bridge?.returnState ?? { step: 3 },
                })
              }
            >
              Suivant
              <ArrowRight size={16} />
            </button>
          )
        ) : step < 3 ? (
          <button
            type="button"
            className="btn-footer btn-footer-next"
            onClick={() => {
              if (step === 2 && !canWrite) {
                navigate("/ims/cncpp/phase1/risques/list");
                return;
              }
              setStep(step + 1);
            }}
          >
            {step === 2 ? (canWrite ? "Accéder au formulaire de saisie" : "Voir les saisies") : "Suivant"}
            <ArrowRight size={16} />
          </button>
        ) : canWriteForm ? (
          <button
            type="button"
            className="btn-footer btn-footer-next"
            disabled={saving}
            onClick={goToStandaloneVerification}
          >
            Terminer l&apos;analyse
            <CheckCircle2 size={16} />
          </button>
        ) : (
          <button
            type="button"
            className="btn-footer btn-footer-next"
            onClick={() => navigate("/ims/cncpp/phase1/risques/list")}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        )}
      </footer>
    </div>
  );
}
