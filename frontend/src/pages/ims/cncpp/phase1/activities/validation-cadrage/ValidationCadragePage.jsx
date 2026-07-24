import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, FileCheck, FileEdit, FileText, ChevronLeft, ChevronRight, CheckCircle2, Target, PenTool } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { canWriteCncppForm, canWriteCncppNoteSection, useCncppFormNav, VCD_CHAMP_APPLICATION_KEYS, VCD_GOUVERNANCE_KEYS } from "../../../../../../ims/cncppFormNav";
import { getPolitiqueCadrageContext } from "../../../../../../ims/phase1Api";
import ValidationCadrageStep1 from "./ValidationCadrageStep1";
import ValidationCadrageStep2 from "./ValidationCadrageStep2";
import ValidationCadrageStep3 from "./ValidationCadrageStep3";
import {
  BRIDGE_ACTIVITY,
  BRIDGE_ACTIVITY_FORM_PATH,
  BRIDGE_VERIFICATION_ROUTE,
  clearValidationBridge,
  isValidationCadrageVpEffectivelyEmpty,
  loadValidationBridge,
  phase1SubmissionIdsFromCadrageApi,
  PHASE1_EMPTY_FORM_TOAST,
  readStandaloneValidationCadrageDraft,
  VERIFICATION_MODE_STANDALONE_VALIDATION_CADRAGE,
  writeStandaloneValidationCadrageDraft,
} from "../validationProblematiquesBridge";

function shouldStartValidationAtStep1(loc) {
  return loc?.state?.validationEntryStep === 1;
}

function shouldStartValidationAtStep3(loc) {
  return loc?.state?.validationEntryStep === 3;
}

export default function ValidationCadragePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, canWrite } = useCncppFormNav();
  const step3Ref = useRef(null);
  const [existingDetail, setExistingDetail] = useState(null);
  const canWriteForm =
    canWriteCncppNoteSection(user, existingDetail, VCD_CHAMP_APPLICATION_KEYS) ||
    canWriteCncppNoteSection(user, existingDetail, VCD_GOUVERNANCE_KEYS) ||
    (!existingDetail && canWriteCncppForm(user, null));
  const [step, setStep] = useState(() => {
    if (shouldStartValidationAtStep1(location)) return 1;
    if (shouldStartValidationAtStep3(location)) return 3;
    const bridge = loadValidationBridge();
    return bridge?.returnState?.step === 3 ? 3 : 1;
  });
  const [step3Restore, setStep3Restore] = useState(() => {
    if (shouldStartValidationAtStep1(location)) return null;
    if (shouldStartValidationAtStep3(location)) return null;
    const bridge = loadValidationBridge();
    return bridge?.validationPayload ?? null;
  });
  const [step3PolitiqueId, setStep3PolitiqueId] = useState(() => {
    if (shouldStartValidationAtStep1(location) || shouldStartValidationAtStep3(location)) return null;
    const bridge = loadValidationBridge();
    return bridge?.politiquePubliqueId ?? bridge?.validationPayload?.politiquePubliqueId ?? null;
  });
  const [step3RestoreKey, setStep3RestoreKey] = useState(() => {
    if (shouldStartValidationAtStep1(location)) return "initial";
    if (shouldStartValidationAtStep3(location)) return `guided-${Date.now()}`;
    return loadValidationBridge()?.validationPayload ? "restored-from-problematiques" : "initial";
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (shouldStartValidationAtStep1(location)) {
      clearValidationBridge();
      setStep(1);
      setStep3Restore(null);
      setStep3PolitiqueId(null);
      setStep3RestoreKey(`initial-${Date.now()}`);
      navigate(location.pathname, { replace: true, state: {} });
      return;
    }

    const routePidRaw = location.state?.politiquePubliqueId;
    const routePid =
      routePidRaw === undefined || routePidRaw === null || routePidRaw === ""
        ? null
        : Number(routePidRaw);

    if (shouldStartValidationAtStep3(location)) {
      clearValidationBridge();
      setStep(3);
      navigate(location.pathname, { replace: true, state: {} });

      if (routePid != null && !Number.isNaN(routePid)) {
        let cancelled = false;
        (async () => {
          try {
            const data = await getPolitiqueCadrageContext(routePid);
            if (cancelled) return;
            const fromApi = phase1SubmissionIdsFromCadrageApi(data.submissions);
            setStep3Restore({
              ...data.validationPayload,
              phase1SubmissionIds: {
                ...(data.validationPayload?.phase1SubmissionIds &&
                typeof data.validationPayload.phase1SubmissionIds === "object"
                  ? data.validationPayload.phase1SubmissionIds
                  : {}),
                ...fromApi,
              },
            });
            setStep3PolitiqueId(routePid);
            setStep3RestoreKey(`ctx-${routePid}-${Date.now()}`);
          } catch (e) {
            if (!cancelled) {
              toast.error(e.message || "Politique introuvable ou inaccessible");
              setStep3Restore(null);
              setStep3PolitiqueId(null);
              setStep3RestoreKey(`guided-err-${Date.now()}`);
            }
          }
        })();
        return () => {
          cancelled = true;
        };
      }

      setStep3Restore(null);
      setStep3PolitiqueId(null);
      setStep3RestoreKey(`guided-${Date.now()}`);
      return;
    }

    const bridge = loadValidationBridge();
    if (bridge?.returnState?.step === 3 && bridge.validationPayload) {
      setStep(3);
      setStep3Restore(bridge.validationPayload);
      setStep3PolitiqueId(bridge.politiquePubliqueId ?? bridge.validationPayload?.politiquePubliqueId ?? null);
      setStep3RestoreKey(`restored-${Date.now()}`);
      clearValidationBridge();
    }
  }, [location.key, navigate, location.pathname]);

  useEffect(() => {
    if (!location.state?.resumeStandaloneVerification) return;
    const rawPid = location.state?.resumePolitiquePubliqueId;
    const pid =
      rawPid === undefined || rawPid === null || rawPid === "" ? NaN : Number(rawPid);
    if (Number.isNaN(pid)) return;
    const draft = readStandaloneValidationCadrageDraft(pid);
    if (!draft?.validationPayload) return;
    setStep(3);
    setStep3Restore(draft.validationPayload);
    setStep3PolitiqueId(pid);
    setStep3RestoreKey(`resume-verify-${Date.now()}`);
    navigate(location.pathname, { replace: true, state: {} });
  }, [
    location.pathname,
    navigate,
    location.key,
    location.state?.resumeStandaloneVerification,
    location.state?.resumePolitiquePubliqueId,
  ]);

  const goToStandaloneVerification = async () => {
    if (!step3Ref.current?.getVerificationRecapPayload?.() && !step3Ref.current?.getPayload?.()) {
      toast.error("Formulaire indisponible");
      return;
    }
    setSaving(true);
    try {
      let pid = null;
      try {
        if (step3Ref.current.ensurePolitiqueLinked) {
          pid = await step3Ref.current.ensurePolitiqueLinked();
        }
      } catch (e) {
        if (e?.message !== "policy") toast.error(e.message || "Politique publique requise");
        setSaving(false);
        return;
      }
      const payload =
        step3Ref.current?.getVerificationRecapPayload?.() ?? step3Ref.current?.getPayload?.();
      if (!payload) {
        toast.error("Formulaire indisponible");
        setSaving(false);
        return;
      }
      if (isValidationCadrageVpEffectivelyEmpty(payload)) {
        toast.error(PHASE1_EMPTY_FORM_TOAST.validationCadrage);
        setSaving(false);
        return;
      }
      const sid = step3Ref.current?.getValidationCadrageSubmissionId?.();
      const hasSid = sid != null && !Number.isNaN(Number(sid));
      const unchanged = hasSid && (step3Ref.current?.hasNoValidationChangesSinceBaseline?.() ?? false);
      if (unchanged) {
        toast.message("Aucune modification à enregistrer — retour à la liste.");
        navigate("/ims/cncpp/phase1/validation/list");
        setSaving(false);
        return;
      }
      const vp = {
        ...payload,
        politiquePubliqueId: pid ?? payload?.politiquePubliqueId,
      };
      const draftPid = pid ?? payload?.politiquePubliqueId;
      writeStandaloneValidationCadrageDraft(draftPid, { validationPayload: vp });
      toast.message("Vérifiez le récapitulatif avant l'enregistrement définitif.");
      navigate(BRIDGE_VERIFICATION_ROUTE, {
        state: {
          activity: BRIDGE_ACTIVITY.VALIDATION_CADRAGE,
          verificationMode: VERIFICATION_MODE_STANDALONE_VALIDATION_CADRAGE,
          validationPayload: vp,
          standaloneValidationCadrage: { existingSubmissionId: sid },
          formPath: BRIDGE_ACTIVITY_FORM_PATH[BRIDGE_ACTIVITY.VALIDATION_CADRAGE],
          returnAfterSave: "/ims/cncpp/phase1/validation/list",
        },
      });
    } catch (e) {
      toast.error(e.message || "Impossible d'ouvrir la vérification");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="vc-page">
      <div className="vc-stepper">
        <div className="vc-progress" style={{ width: `${(step / 3) * 100}%` }}></div>
      </div>
      <style>{`
        .vc-page {
          margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
          padding: 32px 40px 120px 40px;
          background: #ffffff;
          min-height: calc(100vh - 64px);
          font-family: 'Inter', sans-serif;
        }

        .vc-white-card {
          background: #ffffff;
          position: relative;
          max-width: 1300px;
          margin: 0 auto;
        }

        /* --- HEADER SECTION --- */
        .vc-header-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 40px;
          padding-bottom: 24px;
          border-bottom: 1px solid #e2e8f0;
        }

        .vc-header-main {
          display: flex;
          gap: 24px;
          flex: 1;
        }

        .vc-icon-box {
          width: 80px;
          height: 80px;
          background: #eaf4eb;
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          color: #00402f;
        }

        .vc-header-info h1 {
          font-size: 24px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 16px 0;
          line-height: 1.35;
        }

        .vc-header-info p {
          font-size: 15px;
          color: #64748b;
          line-height: 1.6;
          margin: 0;
        }

        /* --- FIXED PROGRESS BAR --- */
        .vc-stepper {
          position: fixed;
          top: 68px; /* Standard header height */
          left: 280px; /* Sidebar width */
          right: 0;
          height: 4px;
          background: #f1f5f9;
          z-index: 1001;
        }
        .vc-progress {
          height: 100%;
          background: #16a34a;
          transition: width 0.3s ease;
        }

        /* --- STICKY FOOTER --- */
        .vc-footer-bar {
          position: fixed;
          bottom: 0;
          left: 280px; /* Sidebar width adjustment */
          right: 0;
          height: 80px;
          background: #ffffff;
          border-top: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 40px;
          z-index: 1000;
        }

        .vc-btn {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 12px 24px;
          border-radius: 10px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.2s;
        }

        .vc-btn-white {
          background: #ffffff;
          border: 1px solid #cbd5e1;
          color: #475569;
        }
        .vc-btn-white:hover {
          background: #f8fafc;
        }

        .vc-btn-green {
          background: #00402f;
          border: 1px solid #00402f;
          color: #ffffff;
        }
        .btn-btn-green:hover {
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

        /* ── Responsive : tablette & mobile ───────────────── */
        @media (max-width: 1024px) {
          .vc-page {
            margin: 0 !important;
            padding: 20px 16px max(120px, calc(96px + env(safe-area-inset-bottom))) !important;
            min-width: 0;
            overflow-x: clip;
          }

          .vc-page > .vc-stepper {
            position: relative !important;
            top: auto !important;
            left: 0 !important;
            right: auto !important;
            width: 100%;
          }

          .vc-white-card {
            max-width: 100%;
          }

          .vc-header-row {
            flex-direction: column;
            align-items: stretch;
            gap: 16px;
            margin-bottom: 24px;
            padding-bottom: 20px;
          }

          .vc-header-main {
            flex-direction: column;
            gap: 14px;
            max-width: 100% !important;
          }

          .vc-icon-box {
            width: 56px;
            height: 56px;
            border-radius: 14px;
          }

          .vc-header-info h1 {
            font-size: 1.35rem;
            line-height: 1.35;
            word-wrap: break-word;
          }

          .vc-header-info p {
            font-size: 14px;
          }

          .vc-footer-bar {
            left: 0 !important;
            right: 0 !important;
            height: auto;
            min-height: 72px;
            padding: 16px max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
          }
        }

        @media (max-width: 640px) {
          .vc-page {
            padding: 16px 12px max(200px, calc(168px + env(safe-area-inset-bottom))) !important;
            scroll-padding-bottom: max(200px, calc(168px + env(safe-area-inset-bottom)));
          }

          .vc-header-info h1 {
            font-size: 1.2rem;
          }

          .vc-footer-bar {
            flex-direction: column;
            align-items: stretch;
            gap: 10px;
          }

          .vc-footer-bar .vc-btn {
            width: 100%;
            justify-content: center;
            white-space: normal;
            text-align: center;
            line-height: 1.35;
          }
        }
      `}</style>

      <div className="vc-white-card">
        <div className="vc-header-row">
          {step === 1 && (
            <div className="vc-header-main" style={{ maxWidth: '70%' }}>
              <div className="vc-icon-box">
                <FileEdit size={40} strokeWidth={1.5} />
              </div>
              <div className="vc-header-info">
                <h1>Le modèle de note de politique publique comporte 7 sections permettant de saisir les propositions clés, le rationnel et la méthodologie d'élaboration de la politique</h1>
                <p>
                  Ce modèle structuré guide la préparation d&apos;une note de politique publique alignée sur les
                  problématiques, le champ d&apos;application, la mise en œuvre et gouvernance, ainsi que les matrices
                  Phase&nbsp;1 (interdépendances, parties prenantes, risques).
                </p>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="vc-header-main" style={{ maxWidth: '70%' }}>
              <div className="vc-icon-box">
                <FileText size={40} strokeWidth={1.5} />
              </div>
              <div className="vc-header-info">
                <h1>Chaque section a un objectif spécifique pour orienter et informer la formulation de la politique publique ou sectorielle à venir</h1>
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="vc-header-main" style={{ maxWidth: '70%' }}>
              <div className="vc-icon-box">
                <PenTool size={40} strokeWidth={1.5} />
              </div>
              <div className="vc-header-info">
                <h1>Saisie de la note de cadrage</h1>
                <p>Renseignez les différentes sections pour générer votre document officiel de cadrage de politique publique.</p>
              </div>
            </div>
          )}
        </div>

        {step === 1 && <ValidationCadrageStep1 />}
        {step === 2 && <ValidationCadrageStep2 />}
        {step === 3 && (
          <ValidationCadrageStep3
            ref={step3Ref}
            initialPayloadKey={step3RestoreKey}
            initialPayload={step3Restore}
            initialPolitiquePubliqueId={step3PolitiqueId}
            existingDetail={existingDetail}
            onExistingSubmissionChange={setExistingDetail}
            returnContext={{
              returnTo: "/ims/cncpp/phase1/validation",
              returnState: { step: 3 },
              mode: "create",
            }}
          />
        )}
      </div>

      {/* Footer Navigation */}
      <div className="vc-footer-bar">
        <button 
          className="vc-btn vc-btn-white" 
          onClick={() => {
            if (step > 1) setStep(step - 1);
            else navigate('/ims/cncpp/phase1');
          }}
        >
          <ArrowLeft size={18} />
          Précédent
        </button>

        <button
          className="vc-btn vc-btn-green"
          disabled={saving}
          onClick={() => {
            if (step < 3) {
              if (step === 2 && !canWrite) {
                navigate("/ims/cncpp/phase1/validation/list");
                return;
              }
              setStep(step + 1);
            } else if (canWriteForm) {
              goToStandaloneVerification();
            } else {
              navigate("/ims/cncpp/phase1/validation/list");
            }
          }}
        >
          {step === 3
            ? saving
              ? "Préparation…"
              : canWriteForm
                ? "Générer la Note"
                : "Suivant"
            : step === 2
              ? canWrite
                ? "Accéder au formulaire de saisie"
                : "Voir les saisies"
              : "Suivant"}
          {step === 3 && canWriteForm ? <CheckCircle2 size={18} /> : <ArrowRight size={18} />}
        </button>
      </div>
    </div>
  );
}
