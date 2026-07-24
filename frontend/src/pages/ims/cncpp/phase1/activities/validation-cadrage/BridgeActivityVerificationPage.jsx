import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, ClipboardCheck, Download, PencilLine } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import {
  canWriteCncppForm,
  canWriteCncppNoteSection,
  VCD_CHAMP_APPLICATION_KEYS,
  VCD_GOUVERNANCE_KEYS,
} from "../../../../../../ims/cncppFormNav";
import { createPhase1Submission, getPhase1Submission, getPolitiqueCadrageContext, getPolitiquePublique, updatePhase1Submission } from "../../../../../../ims/phase1Api";
import { phase1DetailDisplayPayload } from "../_shared/phase1DetailViewPrimitives";
import {
  BRIDGE_ACTIVITY,
  BRIDGE_ACTIVITY_FORM_PATH,
  BRIDGE_ACTIVITY_LABEL,
  buildPhase1CreateBodyFromBridge,
  buildVerificationDisplayPayload,
  clearStandaloneMatrixDraft,
  clearStandaloneProblematiquesDraft,
  clearStandaloneValidationCadrageDraft,
  isPhase1BridgeCreateBodyEmpty,
  loadValidationBridge,
  normalizePhase1PolitiqueId,
  phase1SubmissionPayloadUnchanged,
  PHASE1_EMPTY_FORM_TOAST,
  saveValidationBridge,
  submissionIdFromCadrageContext,
  VERIFICATION_MODE_STANDALONE_MATRIX,
  VERIFICATION_MODE_STANDALONE_PROBLEMATIQUES,
  VERIFICATION_MODE_STANDALONE_VALIDATION_CADRAGE,
} from "../validationProblematiquesBridge";
import { extractMergedNoteFromValidationDetail } from "../guide/cadrageGuideValidationHelpers";
import ProblematiquesDetailView from "../problematiques/ProblematiquesDetailView";
import InterdependancesDetailView from "../interdependances/InterdependancesDetailView";
import PartiesPrenantesDetailView from "../parties-prenantes/PartiesPrenantesDetailView";
import RisquesDetailView from "../risques/RisquesDetailView";
import ValidationCadrageVerificationSummary from "./ValidationCadrageVerificationSummary";

const LIST_PATH_BY_ACTIVITY = {
  [BRIDGE_ACTIVITY.INTERDEPENDANCES]: "/ims/cncpp/phase1/interdependances/list",
  [BRIDGE_ACTIVITY.PARTIES_PRENANTES]: "/ims/cncpp/phase1/parties-prenantes/list",
  [BRIDGE_ACTIVITY.RISQUES]: "/ims/cncpp/phase1/risques/list",
  [BRIDGE_ACTIVITY.PROBLEMATIQUES]: "/ims/cncpp/phase1/problematiques-et-objectifs/list",
  [BRIDGE_ACTIVITY.VALIDATION_CADRAGE]: "/ims/cncpp/phase1/validation/list",
};

const VERIFICATION_ALLOWED_ACTIVITIES = [
  BRIDGE_ACTIVITY.PROBLEMATIQUES,
  BRIDGE_ACTIVITY.INTERDEPENDANCES,
  BRIDGE_ACTIVITY.PARTIES_PRENANTES,
  BRIDGE_ACTIVITY.RISQUES,
  BRIDGE_ACTIVITY.VALIDATION_CADRAGE,
];

function emptyToastMessage(activity) {
  if (activity === BRIDGE_ACTIVITY.VALIDATION_CADRAGE) {
    return PHASE1_EMPTY_FORM_TOAST[BRIDGE_ACTIVITY.VALIDATION_CADRAGE];
  }
  return PHASE1_EMPTY_FORM_TOAST[activity] ?? "La saisie est vide.";
}

function VerificationSummary({ activity, payload }) {
  switch (activity) {
    case BRIDGE_ACTIVITY.PROBLEMATIQUES:
      return <ProblematiquesDetailView payload={payload} />;
    case BRIDGE_ACTIVITY.INTERDEPENDANCES:
      return <InterdependancesDetailView payload={payload} />;
    case BRIDGE_ACTIVITY.PARTIES_PRENANTES:
      return <PartiesPrenantesDetailView payload={payload} />;
    case BRIDGE_ACTIVITY.RISQUES:
      return <RisquesDetailView payload={payload} />;
    case BRIDGE_ACTIVITY.VALIDATION_CADRAGE:
      return <ValidationCadrageVerificationSummary payload={payload} />;
    default:
      return null;
  }
}

export default function BridgeActivityVerificationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const bridge = useMemo(() => loadValidationBridge(), [location.key]);

  const activity = location.state?.activity ?? bridge?.targetActivity;
  const validationPayload = location.state?.validationPayload ?? bridge?.validationPayload;
  const returnTo =
    location.state?.returnTo ??
    bridge?.returnTo ??
    "/ims/cncpp/phase1/validation";
  const returnState = location.state?.returnState ?? bridge?.returnState ?? { step: 3 };
  const formPath =
    location.state?.formPath ??
    (activity ? BRIDGE_ACTIVITY_FORM_PATH[activity] : null);

  const isStandaloneProblematiques =
    location.state?.verificationMode === VERIFICATION_MODE_STANDALONE_PROBLEMATIQUES;

  const isStandaloneMatrix = location.state?.verificationMode === VERIFICATION_MODE_STANDALONE_MATRIX;

  const isStandaloneValidationCadrage =
    location.state?.verificationMode === VERIFICATION_MODE_STANDALONE_VALIDATION_CADRAGE;

  const isStandaloneRecap =
    isStandaloneProblematiques || isStandaloneMatrix || isStandaloneValidationCadrage;

  const existingSubmissionId =
    location.state?.standaloneMatrix?.existingSubmissionId ??
    location.state?.standaloneProblematiques?.existingSubmissionId ??
    location.state?.standaloneValidationCadrage?.existingSubmissionId;

  const [existingDetail, setExistingDetail] = useState(null);
  // Note de cadrage : droit par section (champ / gouvernance), pas sur toute la soumission
  const canWriteForm = isStandaloneValidationCadrage
    ? canWriteCncppNoteSection(user, existingDetail, VCD_CHAMP_APPLICATION_KEYS) ||
      canWriteCncppNoteSection(user, existingDetail, VCD_GOUVERNANCE_KEYS) ||
      canWriteCncppForm(user, existingDetail)
    : canWriteCncppForm(user, existingDetail);

  const [politiqueRow, setPolitiqueRow] = useState(null);
  const [politiqueLoading, setPolitiqueLoading] = useState(false);
  const [persisting, setPersisting] = useState(false);
  const [pdfPrompt, setPdfPrompt] = useState(null);

  useEffect(() => {
    if (!isStandaloneRecap || !activity) {
      setExistingDetail(null);
      return undefined;
    }
    const sidRaw = existingSubmissionId;
    const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
    if (Number.isNaN(sidNum)) {
      setExistingDetail(null);
      return undefined;
    }
    let cancelled = false;
    getPhase1Submission(activity, sidNum)
      .then((detail) => {
        if (!cancelled) setExistingDetail(detail);
      })
      .catch(() => {
        if (!cancelled) setExistingDetail(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isStandaloneRecap, activity, existingSubmissionId]);

  useEffect(() => {
    const rawPid = validationPayload?.politiquePubliqueId;
    if (rawPid === undefined || rawPid === null || rawPid === "") {
      setPolitiqueRow(null);
      setPolitiqueLoading(false);
      return undefined;
    }
    let cancelled = false;
    const pid = Number(rawPid);
    if (Number.isNaN(pid)) {
      setPolitiqueRow(null);
      setPolitiqueLoading(false);
      return undefined;
    }
    setPolitiqueLoading(true);
    getPolitiquePublique(pid)
      .then((row) => {
        if (!cancelled) setPolitiqueRow(row);
      })
      .catch(() => {
        if (!cancelled) {
          setPolitiqueRow(null);
          toast.error("Impossible de charger la politique publique sélectionnée.");
        }
      })
      .finally(() => {
        if (!cancelled) setPolitiqueLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [validationPayload?.politiquePubliqueId]);

  const baseDisplayPayload = useMemo(
    () => buildVerificationDisplayPayload(activity, validationPayload),
    [activity, validationPayload]
  );

  const displayPayload = useMemo(
    () =>
      phase1DetailDisplayPayload({
        payload: baseDisplayPayload,
        politique: politiqueRow
          ? {
              id: politiqueRow.id,
              title: politiqueRow.title,
              policyMeta: politiqueRow.policyMeta,
            }
          : null,
      }),
    [baseDisplayPayload, politiqueRow]
  );

  const activityTitle =
    (activity && BRIDGE_ACTIVITY_LABEL[activity]) || "Activité Phase 1";

  const handleBackToForm = () => {
    if (!formPath) {
      navigate("/ims/cncpp/phase1");
      return;
    }
    if (isStandaloneProblematiques || isStandaloneMatrix) {
      navigate(formPath);
      return;
    }
    if (isStandaloneValidationCadrage) {
      navigate(formPath, {
        state: {
          resumeStandaloneVerification: true,
          resumePolitiquePubliqueId: validationPayload?.politiquePubliqueId,
        },
      });
      return;
    }
    navigate(formPath, { state: { fromValidation: true } });
  };

  const navigateAfterOptionalPdf = async (withPdf, prompt) => {
    if (!prompt) return;
    if (withPdf) {
      try {
        if (prompt.activityApiKey === BRIDGE_ACTIVITY.VALIDATION_CADRAGE) {
          const { downloadCompletCadragePdfFromValidationCadrageDetail } = await import(
            "../completCadragePdfLoader"
          );
          await downloadCompletCadragePdfFromValidationCadrageDetail(prompt.detail);
        } else {
          const { downloadPhase1DetailPdf } = await import("../../../../../../ims/phase1Pdf");
          await downloadPhase1DetailPdf(prompt.activityApiKey, prompt.detail);
        }
      } catch (e) {
        toast.error(e.message || "Téléchargement PDF impossible");
      }
    }
    navigate(prompt.destination);
    setPdfPrompt(null);
  };

  const handleVerifyContinue = async () => {
    setPersisting(true);
    try {
      const body = buildPhase1CreateBodyFromBridge(activity, validationPayload);

      if (isPhase1BridgeCreateBodyEmpty(activity, body, validationPayload)) {
        toast.error(emptyToastMessage(activity));
        return;
      }

      if (isStandaloneMatrix) {
        const apiActivity = activity;
        const sidRaw = location.state?.standaloneMatrix?.existingSubmissionId;
        const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
        const hasSid = !Number.isNaN(sidNum);
        let saved;
        let wrote = false;
        if (hasSid) {
          const detail = await getPhase1Submission(apiActivity, sidNum);
          if (phase1SubmissionPayloadUnchanged(apiActivity, detail, body)) {
            saved = detail;
            wrote = false;
          } else {
            saved = await updatePhase1Submission(apiActivity, sidNum, body);
            wrote = true;
          }
        } else {
          saved = await createPhase1Submission(apiActivity, body);
          wrote = true;
        }
        const pidNorm = normalizePhase1PolitiqueId(validationPayload?.politiquePubliqueId);
        if (pidNorm != null) clearStandaloneMatrixDraft(apiActivity, pidNorm);
        const dest = location.state?.returnAfterSave ?? "/ims/cncpp/phase1";
        if (wrote) {
          toast.success(hasSid ? "Saisie mise à jour" : "Saisie enregistrée");
        }
        setPdfPrompt({
          detail: saved,
          activityApiKey: apiActivity,
          destination: dest,
          title: "Enregistrement confirmé",
          bodyText:
            "Souhaitez-vous télécharger le rapport PDF de cette fiche avant de retourner à la liste des activités ?",
        });
        return;
      }

      if (isStandaloneProblematiques) {
        const sidRaw = location.state?.standaloneProblematiques?.existingSubmissionId;
        const sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
        const hasSid = !Number.isNaN(sidNum);
        let wrote = false;
        if (hasSid) {
          const detail = await getPhase1Submission(activity, sidNum);
          if (phase1SubmissionPayloadUnchanged(activity, detail, body)) {
            wrote = false;
          } else {
            await updatePhase1Submission(activity, sidNum, body);
            wrote = true;
          }
        } else {
          await createPhase1Submission(activity, body);
          wrote = true;
        }
        clearStandaloneProblematiquesDraft(validationPayload?.politiquePubliqueId);
        const dest = location.state?.returnAfterSave ?? "/ims/cncpp/phase1";
        if (wrote) {
          toast.success(hasSid ? "Saisie mise à jour" : "Saisie enregistrée");
        }
        navigate(dest);
        return;
      }

      if (isStandaloneValidationCadrage) {
        const apiActivity = BRIDGE_ACTIVITY.VALIDATION_CADRAGE;
        let sidRaw = location.state?.standaloneValidationCadrage?.existingSubmissionId;
        let sidNum = sidRaw === undefined || sidRaw === null || sidRaw === "" ? NaN : Number(sidRaw);
        if (Number.isNaN(sidNum)) {
          const pidNorm = normalizePhase1PolitiqueId(validationPayload?.politiquePubliqueId);
          if (pidNorm != null) {
            try {
              const ctx = await getPolitiqueCadrageContext(pidNorm);
              const fromCtx = submissionIdFromCadrageContext(ctx, apiActivity);
              if (fromCtx != null) sidNum = fromCtx;
            } catch {
              /* create below if needed */
            }
          }
        }
        const hasSid = !Number.isNaN(sidNum);

        let saved;
        let wrote = false;
        // Fusion serveur : conserver les sections déjà remplies (ex. champ d'application)
        let createBody = body;
        if (hasSid) {
          const detail = await getPhase1Submission(apiActivity, sidNum);
          const serverNote = extractMergedNoteFromValidationDetail(detail) || {};
          const clientNote = body.noteCadrage ?? body.notesCadrage?.[0] ?? {};
          const vcdKeys = new Set([...VCD_CHAMP_APPLICATION_KEYS, ...VCD_GOUVERNANCE_KEYS]);
          const mergedNote = {};
          // Partir de la note serveur (sections VCD uniquement)
          for (const k of vcdKeys) {
            if (k in serverNote) mergedNote[k] = serverNote[k];
          }
          for (const k of vcdKeys) {
            const v = clientNote[k];
            if (v === undefined) continue;
            // Ne pas écraser une valeur serveur avec un champ client vide
            if (String(serverNote[k] ?? "").trim() && !String(v ?? "").trim()) continue;
            mergedNote[k] = v;
          }
          createBody = {
            ...body,
            noteCadrage: mergedNote,
            notesCadrage: [mergedNote],
          };
          if (phase1SubmissionPayloadUnchanged(apiActivity, detail, createBody)) {
            saved = detail;
            wrote = false;
          } else {
            saved = await updatePhase1Submission(apiActivity, sidNum, createBody);
            wrote = true;
          }
        } else {
          saved = await createPhase1Submission(apiActivity, createBody);
          wrote = true;
        }
        const pidNorm = normalizePhase1PolitiqueId(validationPayload?.politiquePubliqueId);
        if (pidNorm != null) clearStandaloneValidationCadrageDraft(pidNorm);
        const dest = location.state?.returnAfterSave ?? "/ims/cncpp/phase1/validation/list";
        if (wrote) {
          toast.success(hasSid ? "Note de cadrage mise à jour" : "Note de cadrage enregistrée");
        } else {
          toast.message("Aucune modification détectée — données déjà enregistrées.");
        }
        setPdfPrompt({
          detail: saved,
          activityApiKey: apiActivity,
          destination: dest,
          title: "Note de cadrage enregistrée",
          bodyText:
            "Souhaitez-vous télécharger le document de cadrage complet (PDF) avant de retourner à la liste ?",
        });
        return;
      }

      const idsMap =
        validationPayload.phase1SubmissionIds && typeof validationPayload.phase1SubmissionIds === "object"
          ? validationPayload.phase1SubmissionIds
          : {};
      const rawSid = idsMap[activity];
      const sidNum =
        rawSid === undefined || rawSid === null || rawSid === "" ? NaN : Number(rawSid);
      const hasSid = !Number.isNaN(sidNum);

      let saved;
      let wrote = false;
      if (hasSid) {
        const detail = await getPhase1Submission(activity, sidNum);
        if (phase1SubmissionPayloadUnchanged(activity, detail, body)) {
          saved = detail;
          wrote = false;
        } else {
          saved = await updatePhase1Submission(activity, sidNum, body);
          wrote = true;
        }
      } else {
        saved = await createPhase1Submission(activity, body);
        wrote = true;
      }

      const resolvedId = saved?.id ?? (hasSid ? sidNum : null);
      const nextIds = {
        ...idsMap,
        ...(resolvedId != null && !Number.isNaN(Number(resolvedId)) ? { [activity]: Number(resolvedId) } : {}),
      };
      const nextVp = { ...validationPayload, phase1SubmissionIds: nextIds };

      const prev = loadValidationBridge() || {};
      const rawPid = validationPayload?.politiquePubliqueId;
      const pidNum =
        rawPid === undefined || rawPid === null || rawPid === "" ? null : Number(rawPid);
      const safePid = pidNum != null && !Number.isNaN(pidNum) ? pidNum : null;
      const destination = returnTo || prev.returnTo || "/ims/cncpp/phase1/validation";
      saveValidationBridge({
        ...prev,
        returnTo: destination,
        returnState: { step: 3, ...(typeof returnState === "object" && returnState ? returnState : {}) },
        politiquePubliqueId: safePid ?? prev.politiquePubliqueId ?? null,
        validationPayload: nextVp,
        targetActivity: null,
      });
      if (wrote) {
        toast.success(hasSid ? "Saisie mise à jour — retour au cadrage" : "Saisie enregistrée — retour au cadrage");
      }
      navigate(destination, { state: typeof returnState === "object" && returnState ? returnState : { step: 3 } });
    } catch (e) {
      toast.error(e.message || "Enregistrement impossible");
    } finally {
      setPersisting(false);
    }
  };

  if (
    !activity ||
    !formPath ||
    !validationPayload ||
    !VERIFICATION_ALLOWED_ACTIVITIES.includes(activity)
  ) {
    return (
      <div className="baf-verify-root">
        <style>{pageCss}</style>
        <div className="baf-verify-inner">
          <p className="baf-verify-intro">
            Impossible d&apos;afficher la vérification (session expirée ou accès direct sans données).
          </p>
          <button type="button" className="baf-btn baf-btn-primary" onClick={() => navigate("/ims/cncpp/phase1/validation")}>
            Ouvrir la validation du cadrage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="baf-verify-root">
      <style>{pageCss}</style>
      <div className="baf-verify-inner">
        <header className="baf-verify-header">
          <span className="baf-verify-badge">Vérification</span>
          <h1 className="baf-verify-title">
            {isStandaloneRecap ? "Récapitulatif avant enregistrement" : "Récapitulatif avant retour au cadrage"}
          </h1>
          <p className="baf-verify-subtitle">
            {isStandaloneRecap ? (
              <>
                Section « <strong>{activityTitle}</strong> » — vérifiez toutes les informations ci-dessous. Vous pouvez
                retourner au formulaire pour corriger la saisie. Lorsque tout est correct, cliquez sur « Vérifier » pour
                enregistrer la fiche (création ou mise à jour) en base.
                {(isStandaloneMatrix || isStandaloneValidationCadrage) && (
                  <>
                    {" "}
                    Vous pourrez ensuite choisir de télécharger un PDF ou non.
                  </>
                )}
              </>
            ) : (
              <>
                Section « <strong>{activityTitle}</strong> » — vérifiez les informations ci-dessous. Les données de la
                politique publique proviennent de la fiche référencée (ministère porteur, domaine, horizon temporel).
                Cliquez sur « Vérifier » pour enregistrer la saisie avant de poursuivre la note de cadrage.
              </>
            )}
          </p>
        </header>

        <div
          className={`baf-verify-body${
            activity === BRIDGE_ACTIVITY.VALIDATION_CADRAGE ? " baf-verify-body--flat" : ""
          }`}
        >
          {politiqueLoading ? (
            <p className="baf-verify-intro" style={{ marginBottom: 0 }}>
              Chargement des informations de la politique publique…
            </p>
          ) : null}
          {activity === BRIDGE_ACTIVITY.VALIDATION_CADRAGE ? (
            <p className="baf-verify-hint">
              Vérifiez la politique publique liée (comme à l&apos;étape « Vérifier la politique publique » du
              guide), puis ouvrez chaque section repliable pour contrôler le corps de la note et les matrices
              complétées dans le flux de cadrage.
            </p>
          ) : null}
          <VerificationSummary activity={activity} payload={displayPayload} />
        </div>
      </div>

      <footer className="baf-verify-footer">
        {!(isStandaloneRecap && !canWriteForm) ? (
          <button
            type="button"
            className="baf-btn baf-btn-secondary"
            onClick={handleBackToForm}
            disabled={persisting || pdfPrompt != null}
          >
            <PencilLine size={16} aria-hidden />
            {isStandaloneRecap ? "Retour au formulaire pour corriger" : `Retour au formulaire (${activityTitle})`}
          </button>
        ) : (
          <span />
        )}
        <button
          type="button"
          className="baf-btn baf-btn-primary"
          onClick={() => {
            if (isStandaloneRecap && !canWriteForm) {
              const dest =
                location.state?.returnAfterSave ??
                LIST_PATH_BY_ACTIVITY[activity] ??
                "/ims/cncpp/phase1";
              navigate(dest);
              return;
            }
            void handleVerifyContinue();
          }}
          disabled={persisting || pdfPrompt != null}
        >
          {isStandaloneRecap && !canWriteForm ? (
            <>
              Suivant
              <ArrowRight size={16} aria-hidden />
            </>
          ) : (
            <>
              <ClipboardCheck size={16} aria-hidden />
              {persisting
                ? "Enregistrement…"
                : isStandaloneRecap
                  ? "Vérifier et enregistrer"
                  : "Vérifier et poursuivre le cadrage"}
            </>
          )}
        </button>
      </footer>

      {pdfPrompt ? (
        <div className="baf-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="baf-pdf-dialog-title">
          <div className="baf-modal-card">
            <div className="baf-modal-icon" aria-hidden>
              <Download size={32} color="#16a34a" strokeWidth={2} />
            </div>
            <h2 id="baf-pdf-dialog-title" className="baf-modal-title">
              {pdfPrompt.title}
            </h2>
            <p className="baf-modal-text">{pdfPrompt.bodyText}</p>
            <div className="baf-modal-actions">
              <button
                type="button"
                className="baf-btn baf-btn-primary"
                onClick={() => navigateAfterOptionalPdf(true, pdfPrompt)}
              >
                <Download size={16} aria-hidden />
                Télécharger le PDF et continuer
              </button>
              <button
                type="button"
                className="baf-btn baf-btn-secondary"
                onClick={() => navigateAfterOptionalPdf(false, pdfPrompt)}
              >
                Continuer sans PDF
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const pageCss = `
  .baf-verify-root {
    margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
    padding: 32px 40px 120px;
    background: #f8fafc;
    min-height: calc(100vh - 64px);
    font-family: 'Inter', system-ui, sans-serif;
    color: #0f172a;
  }
  .baf-verify-inner {
    max-width: 980px;
    margin: 0 auto;
    width: 100%;
  }
  .baf-verify-header {
    margin-bottom: 28px;
  }
  .baf-verify-badge {
    display: inline-block;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: #15803d;
    background: #ecfdf5;
    border: 1px solid #bbf7d0;
    padding: 6px 12px;
    border-radius: 999px;
  }
  .baf-verify-title {
    margin: 14px 0 10px;
    font-size: 24px;
    font-weight: 800;
    color: #064e3b;
    line-height: 1.2;
  }
  .baf-verify-subtitle {
    margin: 0;
    font-size: 14px;
    color: #475569;
    line-height: 1.55;
    max-width: 800px;
  }
  .baf-verify-body {
    background: #fff;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    padding: 24px 28px 32px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.06);
  }
  .baf-verify-body--flat {
    background: transparent;
    border: none;
    box-shadow: none;
    padding: 0;
  }
  .baf-verify-hint {
    margin: 0 0 20px;
    padding: 12px 16px;
    border-radius: 12px;
    border: 1px solid #bbf7d0;
    background: #f0fdf4;
    font-size: 13px;
    font-weight: 600;
    color: #166534;
    line-height: 1.5;
  }
  .baf-verify-intro {
    margin: 0 0 16px;
    font-size: 14px;
    color: #475569;
  }
  .baf-verify-footer {
    position: fixed;
    bottom: 0;
    left: var(--gov-sidebar-w, 280px);
    right: 0;
    background: #fff;
    border-top: 1px solid #e2e8f0;
    padding: 16px 40px;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
    box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.05);
    z-index: 1000;
    transition: left var(--gov-transition, 300ms);
  }
  :global(.gov-collapsed) .baf-verify-footer {
    left: var(--gov-sidebar-collapsed-w, 72px);
  }
  .baf-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 11px 20px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid transparent;
    font-family: inherit;
  }
  .baf-btn-primary {
    background: #00402f;
    color: #fff;
    border-color: #00402f;
  }
  .baf-btn-primary:hover {
    background: #064e3b;
  }
  .baf-btn-secondary {
    background: #fff;
    color: #0f172a;
    border-color: #cbd5e1;
  }
  .baf-btn-secondary:hover {
    background: #f8fafc;
  }
  .baf-btn:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
  .baf-modal-overlay {
    position: fixed;
    top: 0;
    left: var(--gov-sidebar-w, 280px);
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.45);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1100;
    padding: 24px;
    transition: left var(--gov-transition, 300ms);
  }
  :global(.gov-collapsed) .baf-modal-overlay {
    left: var(--gov-sidebar-collapsed-w, 72px);
  }
  .baf-modal-card {
    background: #fff;
    border-radius: 16px;
    padding: 28px 32px 32px;
    max-width: 440px;
    width: 100%;
    box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
    border: 1px solid #e2e8f0;
    text-align: center;
  }
  .baf-modal-icon {
    width: 56px;
    height: 56px;
    margin: 0 auto 16px;
    border-radius: 50%;
    background: #ecfdf5;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .baf-modal-title {
    margin: 0 0 10px;
    font-size: 20px;
    font-weight: 800;
    color: #0f172a;
  }
  .baf-modal-text {
    margin: 0 0 24px;
    font-size: 14px;
    color: #475569;
    line-height: 1.55;
  }
  .baf-modal-actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
`;
