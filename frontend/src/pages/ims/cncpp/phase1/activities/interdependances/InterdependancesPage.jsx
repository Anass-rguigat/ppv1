import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, Network, Save, Share2, BookOpen, Bell, ChevronDown,
  ChevronRight, Target, Users, Layout, ShieldAlert, BarChart3, Clock,
  CheckCircle2, AlertTriangle, Info, Search, HelpCircle, FileText, ChevronLeft, ArrowRight
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { canWriteCncppForm, useCncppFormNav } from "../../../../../../ims/cncppFormNav";
import { getPhase1Submission } from "../../../../../../ims/phase1Api";
import {
  BRIDGE_ACTIVITY,
  BRIDGE_ACTIVITY_FORM_PATH,
  BRIDGE_VERIFICATION_ROUTE,
  buildInterdependancesMatriceFromValidation,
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
import InterdependancesStep2 from "./InterdependancesStep2";
import InterdependancesStep3 from "./InterdependancesStep3";

export default function InterdependancesPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, canWrite } = useCncppFormNav();
  const step3Ref = useRef(null);
  const bridge = useMemo(() => loadValidationBridge(), [location.key]);
  const fromValidation = Boolean(
    bridge?.targetActivity === BRIDGE_ACTIVITY.INTERDEPENDANCES &&
      (location.state?.fromValidation || bridge?.returnTo)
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
  } = usePhase1MatrixPolitiqueBinding("interdependances", { fromValidation });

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
      getPhase1Submission("interdependances", sid)
        .then(setExistingDetail)
        .catch(() => setExistingDetail(null));
    },
    [onPolitiqueContextStandalone, existingSubmissionIdRef]
  );

  const step3Initial = useMemo(() => {
    if (!fromValidation || !bridge?.validationPayload) return null;
    return buildInterdependancesMatriceFromValidation(bridge.validationPayload);
  }, [bridge, fromValidation]);

  const step3Key = fromValidation ? `bridge-interdep-${location.key}` : "standalone";

  const bridgePolitiqueId = useMemo(() => {
    const raw = bridge?.politiquePubliqueId ?? bridge?.validationPayload?.politiquePubliqueId;
    if (raw === undefined || raw === null || raw === "") return null;
    const n = Number(raw);
    return Number.isNaN(n) ? null : n;
  }, [bridge]);

  useEffect(() => {
    const b = loadValidationBridge();
    if (b?.targetActivity === BRIDGE_ACTIVITY.INTERDEPENDANCES && b.returnTo) setStep(3);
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
    if (isPhase1MatrixPayloadEffectivelyEmpty("interdependances", activityPayload)) {
      toast.error(PHASE1_EMPTY_FORM_TOAST.interdependances);
      return;
    }
    let pid;
    try {
      pid = await politiqueRef.current?.ensurePolitiqueLinked?.();
    } catch (e) {
      if (e?.message !== "policy") toast.error(e.message || "Politique publique requise");
      return;
    }
    setSaving(true);
    try {
      const bridgePid = normalizePhase1PolitiqueId(pid ?? bridge.validationPayload?.politiquePubliqueId);
      const baselineSig = stablePhase1MatrixPayloadSignature(
        "interdependances",
        step3Initial ?? {},
        bridgePid
      );
      const curSig = stablePhase1MatrixPayloadSignature("interdependances", activityPayload, bridgePid);
      const unchanged = baselineSig === curSig;

      const validationPayload = {
        ...bridge.validationPayload,
        interdependancesMatrice: activityPayload,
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
          activity: BRIDGE_ACTIVITY.INTERDEPENDANCES,
          validationPayload,
          returnTo,
          returnState: bridge.returnState ?? { step: 3 },
          formPath: BRIDGE_ACTIVITY_FORM_PATH[BRIDGE_ACTIVITY.INTERDEPENDANCES],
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
    if (isPhase1MatrixPayloadEffectivelyEmpty("interdependances", payload)) {
      toast.error(PHASE1_EMPTY_FORM_TOAST.interdependances);
      return;
    }
    let pid;
    try {
      pid = await politiqueRef.current?.ensurePolitiqueLinked?.();
    } catch (e) {
      if (e?.message !== "policy") toast.error(e.message || "Politique publique requise");
      return;
    }
    setSaving(true);
    try {
      const body = withPolitiquePubliqueId({ ...payload, politiquePubliqueId: pid ?? undefined }, bridge);
      const sid = existingSubmissionIdRef.current;
      const curSig = stablePhase1MatrixPayloadSignature("interdependances", body, pid);
      if (sid != null && !Number.isNaN(Number(sid)) && saveBaselineSigRef.current != null) {
        if (curSig === saveBaselineSigRef.current) {
          navigate("/ims/cncpp/phase1");
          return;
        }
      }
      const entries = Array.isArray(payload.entries) ? payload.entries : [];
      writeStandaloneMatrixDraft("interdependances", pid, {
        listPayload: { entries },
        existingSubmissionId: sid,
      });
      toast.message("Vérifiez le récapitulatif avant l'enregistrement définitif.");
      navigate(BRIDGE_VERIFICATION_ROUTE, {
        state: {
          activity: BRIDGE_ACTIVITY.INTERDEPENDANCES,
          verificationMode: VERIFICATION_MODE_STANDALONE_MATRIX,
          validationPayload: {
            interdependancesMatrice: { entries },
            politiquePubliqueId: pid,
          },
          standaloneMatrix: { existingSubmissionId: sid },
          formPath: BRIDGE_ACTIVITY_FORM_PATH[BRIDGE_ACTIVITY.INTERDEPENDANCES],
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
    <div className="inter-container">
      <style>{`
        .inter-container {
          margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
          padding: 32px 40px;
          background: #ffffff;
          min-height: calc(100vh - 64px);
          font-family: 'Inter', sans-serif;
          color: #1e293b;
          padding-bottom: 40px;
        }

        /* --- HEADER --- */
        .inter-header {
          background: #ffffff;
          padding: 12px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #e2e8f0;
          position: sticky;
          top: 0;
          z-index: 100;
        }

        .breadcrumb {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #64748b;
        }

        .breadcrumb-active {
          color: #00402f;
          font-weight: 600;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .guide-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          font-size: 13px;
          font-weight: 600;
          color: #475569;
          background: #ffffff;
        }

        .user-profile {
          display: flex;
          align-items: center;
          gap: 12px;
          padding-left: 20px;
          border-left: 1px solid #e2e8f0;
        }

        .avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: #f1f5f9;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 13px;
          color: #475569;
        }

        /* --- HERO --- */
        .inter-header-container {
          display: flex;
          align-items: flex-start;
          gap: 20px;
          margin-bottom: 40px;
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

        .stepper-spacer {
          display: none;
        }

        :global(.gov-collapsed) .stepper-container {
          left: var(--gov-sidebar-collapsed-w, 72px);
        }

        .progress-bar {
          height: 100%;
          background: #16a34a;
          width: 50%;
          transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .inter-header-icon {
          width: 80px;
          height: 80px;
          background: #eaf4eb;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .inter-header-content {
          flex: 1;
        }

        .inter-title {
          font-size: 26px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 8px 0;
        }

        .inter-subtitle {
          font-size: 14px;
          color: #475569;
          line-height: 1.5;
          margin: 0;
          max-width: 800px;
        }

        .inter-back-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: 6px;
          background: #ffffff;
          border: 1px solid #cbd5e1;
          color: #0f172a;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s;
          margin-top: 4px;
        }
        .inter-back-btn:hover {
          background: #f8fafc;
        }


        /* --- CONTENT GRID --- */
        .main-content.step1-grid {
          display: grid;
          grid-template-columns: 340px 1fr;
          gap: 20px;
        }

        /* --- LEFT COLUMN --- */
        .objectifs-card {
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          overflow: hidden;
        }

        .card-header-green {
          background: #00402f;
          color: #ffffff;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .card-header-green h3 {
          margin: 0;
          font-size: 16px;
          font-weight: 700;
        }

        .card-body {
          padding: 20px;
        }

        .intro-text {
          font-size: 13px;
          line-height: 1.6;
          color: #475569;
          margin-bottom: 24px;
        }

        .goal-item {
          display: flex;
          gap: 16px;
          margin-bottom: 24px;
          padding: 16px;
          border-radius: 12px;
          border: 1px solid #f1f5f9;
          transition: transform 0.2s;
        }

        .goal-item:hover {
          transform: translateX(4px);
          border-color: #e2e8f0;
        }

        .goal-icon {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #f8fafc;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #16a34a;
        }

        .goal-content h4 {
          margin: 0 0 4px 0;
          font-size: 13px;
          font-weight: 700;
          color: #1e293b;
        }

        .goal-content p {
          margin: 0;
          font-size: 12px;
          color: #64748b;
          line-height: 1.5;
        }

        /* --- RIGHT COLUMN --- */
        .structure-card {
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .structure-title-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .structure-title-row h3 {
          margin: 0;
          font-size: 18px;
          font-weight: 700;
        }

        .structure-section {
          display: grid;
          grid-template-columns: 48px 1fr 220px;
          gap: 20px;
          align-items: stretch;
        }

        .vertical-label {
          background: #00402f;
          color: #ffffff;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 12px 0;
          font-size: 14px;
          font-weight: 700;
          writing-mode: vertical-rl;
          transform: rotate(180deg);
        }

        .matrix-preview {
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          display: flex;
          flex-direction: column;
        }

        .matrix-header {
          display: grid;
          grid-template-columns: 100px 1fr 1fr 1fr 60px;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
          padding: 8px;
          font-size: 11px;
          font-weight: 700;
          color: #64748b;
          text-align: center;
        }

        .matrix-row {
          display: grid;
          grid-template-columns: 100px 1fr 1fr 1fr 60px;
          padding: 8px;
          font-size: 11px;
          align-items: center;
          text-align: center;
        }

        .cell-xx { background: #ffffff; border: 1px solid #e2e8f0; padding: 8px; color: #1e293b; font-style: italic; }
        .cell-red-dark { background: #b91c1c; color: #ffffff; padding: 8px; font-weight: 700; font-style: italic; }
        .cell-red-light { background: #fecaca; color: #1e293b; padding: 8px; font-style: italic; }
        .cell-green-dark { background: #15803d; color: #ffffff; padding: 8px; font-weight: 700; font-style: italic; }
        .cell-green-light { background: #dcfce7; color: #1e293b; padding: 8px; font-style: italic; }
        .cell-yellow { background: #facc15; color: #1e293b; padding: 8px; font-style: italic; }

        .side-info-card {
          background: #f8fafc;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          border: 1px solid #f1f5f9;
        }

        .side-info-card h5 {
          margin: 12px 0 0 0;
          font-size: 12px;
          font-weight: 700;
          color: #1e293b;
          line-height: 1.5;
        }

        .side-info-card span {
          color: #16a34a;
          font-weight: 700;
        }

        /* --- LEGEND --- */
        .legend-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px 40px;
          padding-top: 16px;
          border-top: 1px solid #f1f5f9;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 13px;
          font-weight: 500;
          color: #1e293b;
        }

        .legend-box {
          width: 24px;
          height: 16px;
          border-radius: 2px;
        }

        /* --- INFO BOX --- */
        .info-alert-box {
          background: #f4fcf7;
          border-radius: 12px;
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          border: 1px solid #dcfce7;
        }

        .info-alert-text {
          font-size: 13px;
          font-weight: 600;
          color: #00402f;
          line-height: 1.5;
        }

        .info-alert-text em {
          color: #16a34a;
          font-style: normal;
        }

        /* --- FOOTER NAV --- */
        /* --- FIXED FOOTER NAV --- */
        .footer-nav {
          position: fixed;
          bottom: 0;
          right: 0;
          left: var(--gov-sidebar-w, 280px);
          background: #ffffff;
          padding: 20px 40px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid #e2e8f0;
          box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.05);
          z-index: 1000;
          transition: left var(--gov-transition, 300ms);
        }

        :global(.gov-collapsed) .footer-nav {
          left: var(--gov-sidebar-collapsed-w, 72px);
        }

        .btn-footer {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: 8px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          border: none;
        }

        .btn-footer-back {
          background: #f1f5f9;
          color: #475569;
        }

        .btn-footer-back:hover {
          background: #e2e8f0;
        }

        .btn-footer-next {
          background: #00402f;
          color: #ffffff;
        }

        .btn-footer-next:hover {
          background: #064e3b;
        }

        .btn-draft {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          padding: 10px 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          color: #64748b;
        }

        .nav-right-group {
          display: flex;
          gap: 16px;
        }

        .btn-back {
          padding: 10px 24px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          font-size: 13px;
          font-weight: 600;
          color: #475569;
          cursor: pointer;
        }

        .btn-next {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 24px;
          border-radius: 8px;
          background: #00402f;
          color: #ffffff;
          font-size: 13px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          transition: background 0.2s;
        }

        .btn-next:hover {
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
          .inter-container {
            margin: 0 !important;
            padding: 20px 16px max(120px, calc(96px + env(safe-area-inset-bottom))) !important;
            min-width: 0;
            overflow-x: clip;
          }

          .inter-container .stepper-container {
            position: relative !important;
            top: auto !important;
            left: 0 !important;
            right: auto;
            width: 100%;
          }

          .stepper-spacer {
            display: none;
          }

          .inter-header-container {
            flex-direction: column;
            align-items: flex-start;
            gap: 14px;
            margin-bottom: 24px;
            margin-top: 0;
          }

          .inter-header-icon {
            width: 56px;
            height: 56px;
          }

          .inter-title {
            font-size: 1.35rem;
            line-height: 1.3;
          }

          .inter-subtitle {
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

          .main-content.step1-grid {
            display: grid !important;
            grid-template-columns: 1fr !important;
            gap: 20px;
          }

          .objectifs-card,
          .structure-card {
            min-width: 0;
            max-width: 100%;
          }

          .structure-section {
            display: grid !important;
            grid-template-columns: 1fr !important;
            gap: 12px;
            align-items: stretch;
          }

          .vertical-label {
            writing-mode: horizontal-tb !important;
            transform: none !important;
            padding: 10px 14px !important;
            width: 100% !important;
            min-height: auto;
            border-radius: 8px;
          }

          .matrix-preview {
            width: 100%;
            max-width: 100%;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
          }

          .matrix-header,
          .matrix-row {
            min-width: 360px;
          }

          .side-info-card {
            width: 100%;
            max-width: 100%;
            box-sizing: border-box;
            padding: 16px;
          }

          .side-info-card h5 {
            word-wrap: break-word;
            overflow-wrap: break-word;
          }

          .legend-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px 16px;
          }

          .legend-item {
            min-width: 0;
            font-size: 12px;
          }

          .info-alert-box {
            flex-wrap: wrap;
          }

          .info-alert-text {
            min-width: 0;
            flex: 1;
          }
        }

        @media (max-width: 640px) {
          .inter-container {
            padding: 16px 12px max(200px, calc(168px + env(safe-area-inset-bottom))) !important;
          }

          .inter-title {
            font-size: 1.2rem;
          }

          .card-body {
            padding: 16px;
          }

          .goal-item {
            padding: 12px;
            margin-bottom: 16px;
          }

          .structure-card {
            padding: 16px;
            gap: 16px;
          }

          .structure-title-row h3 {
            font-size: 16px;
          }

          .legend-grid {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .info-alert-box {
            flex-direction: column;
            align-items: flex-start;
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

          .nav-right-group {
            flex-direction: column;
            width: 100%;
            gap: 10px;
          }
        }
      `}</style>

      <div className="stepper-container">
        <div className="progress-bar" style={{ width: step === 1 ? '33.3%' : step === 2 ? '66.6%' : '100%' }}></div>
      </div>

      {/* HEADER SECTION */}
      <div className="inter-header-container">
        <div className="inter-header-icon">
          {step === 1 && <Network size={32} strokeWidth={2.5} color="#00402f" />}
          {step === 2 && <Target size={32} strokeWidth={2.5} color="#00402f" />}
          {step === 3 && <FileText size={32} strokeWidth={2.5} color="#00402f" />}
        </div>
        <div className="inter-header-content">
          <h1 className="inter-title">
            {step === 1 && 'Cartographie des interdépendances'}
            {step === 2 && 'La première étude des interdépendances'}
            {step === 3 && "Formulaire d'analyse des interdépendances"}
          </h1>
          <p className="inter-subtitle">
            {step === 1 && (
              <>La cartographie des interdépendances a pour objectif d'exposer les synergies, conflits ou chevauchements potentiels entre politiques et sera modélisée par une <strong style={{ color: '#16a34a' }}>carte thermique</strong>.</>
            )}
            {step === 2 && (
              <>La première étude des interdépendances se fera en phase de cadrage pour positionner les objectifs de la nouvelle politique et celles existantes afin d'éviter toute redondance.</>
            )}
            {step === 3 && (
              <>Veuillez formaliser les interdépendances identifiées lors de l'étude préalable afin de mettre à jour la matrice institutionnelle.</>
            )}
          </p>
        </div>
      </div>

      {/* MAIN CONTENT GRID */}
      <div className={`main-content ${step === 1 ? 'step1-grid' : ''}`} style={{ paddingBottom: step < 3 ? '100px' : '80px' }}>
        {step === 1 ? (
          <>
        {/* LEFT COLUMN */}
        <div className="objectifs-card">
          <div className="card-header-green">
            <Target size={20} />
            <h3>Objectifs de la cartographie</h3>
          </div>
          <div className="card-body">
            <p className="intro-text">
              La matrice d'interdépendance permet d'exposer les synergies et les contradictions potentielles qui pourraient affecter la cohérence de l'action des acteurs publics :
            </p>

            <div className="goal-item">
              <div className="goal-icon"><Layout size={20} /></div>
              <div className="goal-content">
                <h4>Optimisation des synergies :</h4>
                <p>Repère les opportunités où des politiques peuvent se renforcer mutuellement, maximisant l'efficacité des actions publiques.</p>
              </div>
            </div>

            <div className="goal-item">
              <div className="goal-icon"><ShieldAlert size={20} /></div>
              <div className="goal-content">
                <h4>Prévention des chevauchements et conflits d'objectifs :</h4>
                <p>Anticipe les contradictions entre politiques qui pourraient nuire à leur efficacité ou générer des résultats opposés.</p>
              </div>
            </div>

            <div className="goal-item">
              <div className="goal-icon"><BarChart3 size={20} /></div>
              <div className="goal-content">
                <h4>Gestion efficace des ressources :</h4>
                <p>Évite les redondances dans l'allocation des ressources humaines et financières, assurant un usage optimal.</p>
              </div>
            </div>

            <div className="goal-item">
              <div className="goal-icon"><Clock size={20} /></div>
              <div className="goal-content">
                <h4>Coordination temporelle :</h4>
                <p>Aligne les calendriers et phasages des différentes politiques pour éviter des retards ou conflits dans leur mise en œuvre.</p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="structure-card">
          <div className="structure-title-row">
            <Layout size={20} color="#00402f" />
            <h3>Structure de la cartographie</h3>
          </div>

          <div className="structure-section">
            <div className="vertical-label">Cadrage</div>
            <div className="matrix-preview">
              <div className="matrix-header">
                <div></div>
                <div>PP.S1</div>
                <div>PP.S2</div>
                <div>PP.S3</div>
                <div>...</div>
              </div>
              <div className="matrix-row">
                <div style={{ fontWeight: 700, color: '#475569', background: '#f1f5f9' }}>Objectifs</div>
                <div className="cell-red-light">xx</div>
                <div className="cell-green-light">xx</div>
                <div className="cell-xx">xx</div>
                <div className="cell-xx">xx</div>
              </div>
            </div>
            <div className="side-info-card">
              <BarChart3 size={24} color="#00402f" />
              <h5>Analyse des inter-dépendances au niveau de la <span>gouvernance</span></h5>
            </div>
          </div>

          <div className="structure-section">
            <div className="vertical-label" style={{ background: '#064e3b' }}>Élaboration</div>
            <div className="matrix-preview">
              <div className="matrix-header">
                <div></div>
                <div>PP.S1</div>
                <div>PP.S2</div>
                <div>PP.S3</div>
                <div>...</div>
              </div>
              <div className="matrix-row">
                <div style={{ fontWeight: 700, color: '#475569', background: '#f1f5f9' }}>Objectifs</div>
                <div className="cell-red-dark">xx</div>
                <div className="cell-green-dark">xx</div>
                <div className="cell-red-light">xx</div>
                <div className="cell-yellow">xx</div>
              </div>
              <div className="matrix-row">
                <div style={{ fontWeight: 700, color: '#475569', background: '#f1f5f9' }}>Temporalité</div>
                <div className="cell-green-dark">xx</div>
                <div className="cell-yellow">xx</div>
                <div className="cell-xx">xx</div>
                <div className="cell-green-dark">xx</div>
              </div>
              <div className="matrix-row">
                <div style={{ fontWeight: 700, color: '#475569', background: '#f1f5f9' }}>Moyen</div>
                <div className="cell-red-light">xx</div>
                <div className="cell-xx">xx</div>
                <div className="cell-red-light">xx</div>
                <div className="cell-xx">xx</div>
              </div>
            </div>
            <div className="side-info-card">
              <Users size={24} color="#16a34a" />
              <h5>Analyse des inter-dépendances détaillée, sur les <span>modalités de collaboration</span></h5>
            </div>
          </div>

          <div className="legend-grid">
            <div className="legend-item"><div className="legend-box" style={{ background: '#15803d' }}></div> Synergie forte</div>
            <div className="legend-item"><div className="legend-box" style={{ background: '#dcfce7' }}></div> Synergie</div>
            <div className="legend-item"><div className="legend-box" style={{ background: '#facc15' }}></div> Ambiguïté</div>
            <div className="legend-item"><div className="legend-box" style={{ background: '#b91c1c' }}></div> Conflit</div>
            <div className="legend-item"><div className="legend-box" style={{ background: '#fecaca' }}></div> Chevauchement</div>
            <div className="legend-item"><div className="legend-box" style={{ background: '#f2f2f2' }}></div> Neutralité</div>
          </div>

          <div className="info-alert-box">
            <Search size={24} color="#16a34a" />
            <div className="info-alert-text">
              Les interdépendances entre la politique potentielle et les politiques existantes seront <em>catégorisées par l'incidence et les domaines départementaux d'incidence</em>
            </div>
          </div>
        </div>
          </>
        ) : step === 2 ? (
          <InterdependancesStep2 />
        ) : (
          <>
            <div style={{ maxWidth: 960, margin: "0 auto 24px", padding: "0 12px", width: "100%" }}>
              {fromValidation ? (
                <p className="prob-return-banner">
                  Complétez la matrice d&apos;interdépendances pour la note de cadrage. La politique est celle choisie à
                  l&apos;étape 3 ; elle n&apos;est pas modifiable ici.
                </p>
              ) : null}
              <PolitiquePubliqueBlock
                ref={politiqueRef}
                key={`${step3Key}-pol`}
                idPrefix="interdependances-pp"
                layout="problematiques"
                sectionClassName="prob-form-block"
                readOnly={Boolean(fromValidation)}
                initialPolitiquePubliqueId={fromValidation ? bridgePolitiqueId : null}
                onPolitiqueIdChange={!fromValidation ? onPolitiqueIdChange : undefined}
                onContextLoaded={!fromValidation ? onPolitiqueContext : undefined}
              />
            </div>
            <InterdependancesStep3
              ref={step3Ref}
              key={step3Key}
              initialPayloadKey={fromValidation ? step3Key : `standalone-${standaloneMatriceKey}`}
              initialPayload={fromValidation ? step3Initial : standaloneMatrice}
              readOnly={!canWriteForm}
            />
          </>
        )}
      </div>

      {/* FOOTER NAV */}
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
                navigate("/ims/cncpp/phase1/interdependances/list");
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
            onClick={() => navigate("/ims/cncpp/phase1/interdependances/list")}
          >
            Suivant
            <ArrowRight size={16} />
          </button>
        )}
      </footer>
    </div>
  );
}
