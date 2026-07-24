import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { ArrowRight, ArrowUp, CheckCircle2, Circle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import PolitiquePubliqueBlock from "../PolitiquePubliqueBlock";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canCreateCncppSubmission } from "../../../../../../ims/access";
import {
  canWriteCncppNoteSection,
  VCD_CHAMP_APPLICATION_KEYS,
  VCD_GOUVERNANCE_KEYS,
} from "../../../../../../ims/cncppFormNav";
import { getPhase1Submission } from "../../../../../../ims/phase1Api";
import {
  BRIDGE_ACTIVITY,
  getInterdependancesMatriceStatus,
  getPartiesPrenantesMatriceStatus,
  getProblematiquesBundleStatus,
  getRisquesMatriceStatus,
  phase1SubmissionIdsFromCadrageApi,
  saveValidationBridge,
} from "../validationProblematiquesBridge";

function notifyValidationExistingSubmission(ids, onExistingSubmissionChange) {
  if (typeof onExistingSubmissionChange !== "function") return;
  const raw = ids?.["validation-cadrage"];
  if (raw === undefined || raw === null || raw === "") {
    onExistingSubmissionChange(null);
    return;
  }
  const n = Number(raw);
  if (Number.isNaN(n)) {
    onExistingSubmissionChange(null);
    return;
  }
  getPhase1Submission("validation-cadrage", n)
    .then(onExistingSubmissionChange)
    .catch(() => onExistingSubmissionChange(null));
}

function emptyValidationNote() {
  return {
    champApplication: "",
    champSecteursTerritoiresPopulations: "",
    champElementsExclus: "",
    pilotage: "",
    coordination: "",
    acteursAssocies: "",
    budgetPrevisionnel: "",
  };
}

function pickValidationNoteFromMerged(note) {
  const base = emptyValidationNote();
  if (!note || typeof note !== "object") return base;
  for (const k of Object.keys(base)) {
    if (Object.prototype.hasOwnProperty.call(note, k)) base[k] = note[k];
  }
  return base;
}

/** Persiste uniquement champ d'application + gouvernance (pas les problématiques). */
function mergeNoteForPersist(_statusSnapshotNote, noteCadrage) {
  return {
    ...emptyValidationNote(),
    ...pickValidationNoteFromMerged(noteCadrage),
  };
}

function stableSortedNoteForSignature(mergedNote) {
  const keys = Object.keys(mergedNote || {}).sort();
  const sorted = {};
  for (const k of keys) sorted[k] = mergedNote[k];
  return sorted;
}

function normalizePolitiquePubliqueIdForSignature(raw) {
  if (raw === undefined || raw === null || raw === "") return null;
  const n = Number(raw);
  return Number.isNaN(n) ? null : n;
}

function stableValidationSaveSignature({ mergedNote, politiquePubliqueId }) {
  const p = normalizePolitiquePubliqueIdForSignature(politiquePubliqueId);
  return JSON.stringify({ p, note: stableSortedNoteForSignature(mergedNote) });
}

function OuiNonSelect({ id, label, value, onChange, disabled }) {
  return (
    <>
      <label className="vcs3-label" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="vcs3-input" value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        <option value="">Sélectionner…</option>
        <option value="Oui">Oui</option>
        <option value="Non">Non</option>
      </select>
    </>
  );
}

function ActivityRedirectBlock({ sectionId, title, description, formName, status, readOnly, onOpen }) {
  const statusLabel =
    status === "complete" ? "Complété" : status === "partial" ? "En cours" : "À compléter";

  const buttonLabel =
    status === "complete"
      ? readOnly
        ? `Consulter le formulaire ${formName}`
        : `Modifier dans le formulaire ${formName}`
      : `Compléter dans le formulaire ${formName}`;

  return (
    <div id={sectionId} className="vcs3-section vcs3-nav-target vcs3-prob-section">
      <h2 className="vcs3-section-title">{title}</h2>
      <p className="vcs3-prob-desc">{description}</p>
      <div className="vcs3-prob-actions">
        <div className={`vcs3-prob-status vcs3-prob-status--${status}`}>
          {status === "complete" ? <CheckCircle2 size={18} aria-hidden /> : <Circle size={18} aria-hidden />}
          <span>{statusLabel}</span>
        </div>
        {onOpen ? (
          <button type="button" className="vcs3-btn-prob" onClick={onOpen}>
            {buttonLabel}
            <ArrowRight size={18} aria-hidden />
          </button>
        ) : null}
      </div>
    </div>
  );
}

function NoteCorpsFields({
  note,
  setField,
  readOnlyChamp = false,
  readOnlyGouvernance = false,
  readOnlyProblematiques = false,
  readOnlyInterdependances = false,
  readOnlyPartiesPrenantes = false,
  readOnlyRisques = false,
  mergedNoteForProbStatus,
  interdependancesMatrice,
  partiesPrenantesMatrice,
  risquesMatrice,
  onOpenProblematiques,
  onOpenInterdependances,
  onOpenPartiesPrenantes,
  onOpenRisques,
  showProblematiquesBlock = true,
}) {
  const probNote = mergedNoteForProbStatus && typeof mergedNoteForProbStatus === "object" ? mergedNoteForProbStatus : {};

  return (
    <>
      {showProblematiquesBlock ? (
        <ActivityRedirectBlock
          sectionId="sec-problematiques"
          title="Préciser objectifs"
          description={
            <>
              Les blocs suivants se renseignent dans le formulaire <strong>Problématiques</strong> (étape 1.1.1), pour la
              politique sélectionnée ci-dessus, puis le statut est repris ici.
            </>
          }
          formName="problématiques"
          status={getProblematiquesBundleStatus(probNote)}
          readOnly={readOnlyProblematiques}
          onOpen={onOpenProblematiques}
        />
      ) : null}

      <div id="sec-5" className="vcs3-section vcs3-nav-target">
        <h2 className="vcs3-section-title">Champ d&apos;application</h2>
        <div className="vcs3-field-group">
          <label className="vcs3-label" htmlFor="vc-champ-1">
            Quel est le champ d&apos;application de la politique publique ?
          </label>
          <textarea
            id="vc-champ-1"
            className="vcs3-textarea"
            disabled={readOnlyChamp}
            value={note.champApplication}
            onChange={(e) => setField("champApplication", e.target.value)}
          />
        </div>
        <div className="vcs3-field-group">
          <label className="vcs3-label" htmlFor="vc-champ-2">
            Quels secteurs, territoires ou populations sont concernés ?
          </label>
          <textarea
            id="vc-champ-2"
            className="vcs3-textarea"
            disabled={readOnlyChamp}
            value={note.champSecteursTerritoiresPopulations}
            onChange={(e) => setField("champSecteursTerritoiresPopulations", e.target.value)}
          />
        </div>
        <div className="vcs3-field-group">
          <label className="vcs3-label" htmlFor="vc-champ-excl">
            Quels éléments sont exclus du périmètre ?
          </label>
          <textarea
            id="vc-champ-excl"
            className="vcs3-textarea"
            disabled={readOnlyChamp}
            value={note.champElementsExclus}
            onChange={(e) => setField("champElementsExclus", e.target.value)}
          />
        </div>
      </div>

      <ActivityRedirectBlock
        sectionId="sec-6"
        title="Matrice des interdépendances"
        description={
          <>
            La matrice se renseigne dans le formulaire <strong>Interdépendances</strong> (étape 3), pour la politique
            sélectionnée, puis le statut est repris ici.
          </>
        }
        formName="interdépendances"
        status={getInterdependancesMatriceStatus(interdependancesMatrice)}
        readOnly={readOnlyInterdependances}
        onOpen={onOpenInterdependances}
      />

      <div id="sec-7" className="vcs3-section vcs3-nav-target">
        <h2 className="vcs3-section-title">Mise en œuvre et gouvernance</h2>
        <div className="vcs3-field-group">
          <label className="vcs3-label" htmlFor="vc-pilot">
            Quelle entité assurera le pilotage de la note de politique publique ?
          </label>
          <textarea
            id="vc-pilot"
            className="vcs3-textarea"
            disabled={readOnlyGouvernance}
            value={note.pilotage}
            onChange={(e) => setField("pilotage", e.target.value)}
          />
        </div>
        <div className="vcs3-field-group">
          <OuiNonSelect
            id="vc-coord"
            label="Un mécanisme de coordination est-il envisagé pour élaborer cette note de politique publique ?"
            value={note.coordination}
            onChange={(v) => setField("coordination", v)}
            disabled={readOnlyGouvernance}
          />
        </div>
        <div className="vcs3-field-group">
          <label className="vcs3-label" htmlFor="vc-acteurs">
            Quels autres acteurs ou départements devront être associés ?
          </label>
          <textarea
            id="vc-acteurs"
            className="vcs3-textarea"
            disabled={readOnlyGouvernance}
            value={note.acteursAssocies}
            onChange={(e) => setField("acteursAssocies", e.target.value)}
          />
        </div>
        <div className="vcs3-field-group">
          <OuiNonSelect
            id="vc-budget"
            label="Un budget prévisionnel est-il envisagé ?"
            value={note.budgetPrevisionnel}
            onChange={(v) => setField("budgetPrevisionnel", v)}
            disabled={readOnlyGouvernance}
          />
        </div>
      </div>

      <ActivityRedirectBlock
        sectionId="sec-8"
        title="Matrice des parties prenantes"
        description={
          <>
            La matrice se renseigne dans le formulaire <strong>Parties prenantes</strong> (étape 3), pour la politique
            sélectionnée, puis le statut est repris ici.
          </>
        }
        formName="parties prenantes"
        status={getPartiesPrenantesMatriceStatus(partiesPrenantesMatrice)}
        readOnly={readOnlyPartiesPrenantes}
        onOpen={onOpenPartiesPrenantes}
      />

      <ActivityRedirectBlock
        sectionId="sec-risques"
        title="Matrice des risques"
        description={
          <>
            La matrice se renseigne dans le formulaire <strong>Risques</strong> (étape 3), pour la politique
            sélectionnée, puis le statut est repris ici.
          </>
        }
        formName="risques"
        status={getRisquesMatriceStatus(risquesMatrice)}
        readOnly={readOnlyRisques}
        onOpen={onOpenRisques}
      />
    </>
  );
}

const ValidationCadrageStep3 = forwardRef(function ValidationCadrageStep3(
  {
    initialPayloadKey = null,
    initialPayload = null,
    initialPolitiquePubliqueId = null,
    existingDetail = null,
    returnContext = null,
    onExistingSubmissionChange = null,
  },
  ref
) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canWrite = canCreateCncppSubmission(user);
  const readOnlyChamp = !canWriteCncppNoteSection(user, existingDetail, VCD_CHAMP_APPLICATION_KEYS);
  const readOnlyGouvernance = !canWriteCncppNoteSection(user, existingDetail, VCD_GOUVERNANCE_KEYS);
  const showProblematiquesBlock = canWrite;
  const [activeSection, setActiveSection] = useState("sec-meta");
  const [noteCadrage, setNoteCadrage] = useState(() => emptyValidationNote());
  const [statusSnapshotNote, setStatusSnapshotNote] = useState(null);
  const [interdependancesMatrice, setInterdependancesMatrice] = useState(null);
  const [partiesPrenantesMatrice, setPartiesPrenantesMatrice] = useState(null);
  const [risquesMatrice, setRisquesMatrice] = useState(null);
  const politiqueRef = useRef(null);
  const layoutRootRef = useRef(null);
  const phase1SubmissionIdsRef = useRef({});
  const noteCadrageRef = useRef(noteCadrage);
  noteCadrageRef.current = noteCadrage;
  const baselineSaveSignatureRef = useRef(null);

  const bridgeCtx = useCallback(
    () =>
      returnContext ?? {
        returnTo: "/ims/cncpp/phase1/validation",
        returnState: { step: 3 },
        mode: "create",
      },
    [returnContext]
  );

  const handlePolitiqueIdChange = useCallback((id) => {
    if (id == null) {
      phase1SubmissionIdsRef.current = {};
      setStatusSnapshotNote(null);
      setNoteCadrage(emptyValidationNote());
      setInterdependancesMatrice(null);
      setPartiesPrenantesMatrice(null);
      setRisquesMatrice(null);
      baselineSaveSignatureRef.current = stableValidationSaveSignature({
        mergedNote: mergeNoteForPersist(null, emptyValidationNote()),
        politiquePubliqueId: null,
      });
    }
  }, []);

  const applyValidationPayloadSlice = useCallback((vp) => {
    if (!vp || typeof vp !== "object") return;
    const merged = Array.isArray(vp.notesCadrage) && vp.notesCadrage[0] ? vp.notesCadrage[0] : vp.noteCadrage;
    if (merged && typeof merged === "object") {
      setStatusSnapshotNote(merged);
      setNoteCadrage(pickValidationNoteFromMerged(merged));
    } else {
      setStatusSnapshotNote(null);
      setNoteCadrage(emptyValidationNote());
    }
    setInterdependancesMatrice(vp.interdependancesMatrice ?? null);
    setPartiesPrenantesMatrice(vp.partiesPrenantesMatrice ?? null);
    setRisquesMatrice(vp.risquesMatrice ?? null);
    const mergedForSig =
      merged && typeof merged === "object"
        ? mergeNoteForPersist(merged, pickValidationNoteFromMerged(merged))
        : mergeNoteForPersist(null, pickValidationNoteFromMerged(noteCadrageRef.current));
    const pidForSig = normalizePolitiquePubliqueIdForSignature(
      vp.politiquePubliqueId ?? politiqueRef.current?.getPolitiquePubliqueId?.()
    );
    baselineSaveSignatureRef.current = stableValidationSaveSignature({
      mergedNote: mergedForSig,
      politiquePubliqueId: pidForSig,
    });
  }, []);

  const mergeSubmissionIdsFromContext = useCallback((data) => {
    const fromApi = phase1SubmissionIdsFromCadrageApi(data?.submissions);
    phase1SubmissionIdsRef.current = {
      ...phase1SubmissionIdsRef.current,
      ...fromApi,
    };
  }, []);

  const onPolitiqueContext = useCallback(
    (data) => {
      if (data == null) {
        handlePolitiqueIdChange(null);
        if (typeof onExistingSubmissionChange === "function") onExistingSubmissionChange(null);
        return;
      }
      applyValidationPayloadSlice(data?.validationPayload);
      mergeSubmissionIdsFromContext(data);
      notifyValidationExistingSubmission(phase1SubmissionIdsRef.current, onExistingSubmissionChange);
    },
    [applyValidationPayloadSlice, mergeSubmissionIdsFromContext, handlePolitiqueIdChange, onExistingSubmissionChange]
  );

  useEffect(() => {
    if (initialPayload == null) {
      phase1SubmissionIdsRef.current = {};
      setStatusSnapshotNote(null);
      setNoteCadrage(emptyValidationNote());
      setInterdependancesMatrice(null);
      setPartiesPrenantesMatrice(null);
      setRisquesMatrice(null);
      baselineSaveSignatureRef.current = stableValidationSaveSignature({
        mergedNote: mergeNoteForPersist(null, emptyValidationNote()),
        politiquePubliqueId: null,
      });
      if (typeof onExistingSubmissionChange === "function") onExistingSubmissionChange(null);
      return;
    }
    applyValidationPayloadSlice(initialPayload);
    const ids = initialPayload.phase1SubmissionIds;
    phase1SubmissionIdsRef.current = ids && typeof ids === "object" ? { ...ids } : {};
    notifyValidationExistingSubmission(phase1SubmissionIdsRef.current, onExistingSubmissionChange);
  }, [initialPayloadKey, initialPayload, applyValidationPayloadSlice, onExistingSubmissionChange]);

  const buildValidationPayload = useCallback(() => {
    const noteData = mergeNoteForPersist(statusSnapshotNote, noteCadrage);
    const pidRaw = politiqueRef.current?.getPolitiquePubliqueId?.();
    const pid = pidRaw === undefined || pidRaw === null || pidRaw === "" ? null : Number(pidRaw);
    const safePid = pid != null && !Number.isNaN(pid) ? pid : null;
    return {
      notesCadrage: [noteData],
      noteCadrage: noteData,
      ...(safePid != null ? { politiquePubliqueId: safePid } : {}),
    };
  }, [noteCadrage, statusSnapshotNote]);

  const persistBridgeAndGo = useCallback(
    async (targetActivity, path) => {
      let pid;
      try {
        pid = await politiqueRef.current?.ensurePolitiqueLinked?.();
      } catch (e) {
        if (e?.message !== "policy") toast.error(e.message || "Impossible de préparer la politique publique");
        return;
      }
      const base = buildValidationPayload();
      const vp = {
        ...base,
        politiquePubliqueId: pid,
        interdependancesMatrice,
        partiesPrenantesMatrice,
        risquesMatrice,
        phase1SubmissionIds: { ...phase1SubmissionIdsRef.current },
      };
      saveValidationBridge({
        ...bridgeCtx(),
        politiquePubliqueId: pid,
        validationPayload: vp,
        targetActivity,
      });
      navigate(path, { state: { fromValidation: true } });
    },
    [
      bridgeCtx,
      buildValidationPayload,
      navigate,
      interdependancesMatrice,
      partiesPrenantesMatrice,
      risquesMatrice,
    ]
  );

  const handleOpenProblematiques = useCallback(async () => {
    try {
      await persistBridgeAndGo(BRIDGE_ACTIVITY.PROBLEMATIQUES, "/ims/cncpp/phase1/problematiques");
    } catch {
      /* toast dans persistBridge */
    }
  }, [persistBridgeAndGo]);

  const handleOpenInterdependances = useCallback(async () => {
    try {
      await persistBridgeAndGo(BRIDGE_ACTIVITY.INTERDEPENDANCES, "/ims/cncpp/phase1/interdependances");
    } catch {
      /* toast dans persistBridge */
    }
  }, [persistBridgeAndGo]);

  const handleOpenPartiesPrenantes = useCallback(async () => {
    try {
      await persistBridgeAndGo(BRIDGE_ACTIVITY.PARTIES_PRENANTES, "/ims/cncpp/phase1/parties-prenantes");
    } catch {
      /* toast dans persistBridge */
    }
  }, [persistBridgeAndGo]);

  const handleOpenRisques = useCallback(async () => {
    try {
      await persistBridgeAndGo(BRIDGE_ACTIVITY.RISQUES, "/ims/cncpp/phase1/risques");
    } catch {
      /* toast dans persistBridge */
    }
  }, [persistBridgeAndGo]);

  useImperativeHandle(
    ref,
    () => ({
      getPayload: () => buildValidationPayload(),
      getVerificationRecapPayload: () => {
        const base = buildValidationPayload();
        const pidRaw = politiqueRef.current?.getPolitiquePubliqueId?.();
        const pid =
          pidRaw === undefined || pidRaw === null || pidRaw === ""
            ? null
            : Number(pidRaw);
        const safePid = pid != null && !Number.isNaN(pid) ? pid : null;
        return {
          ...base,
          ...(safePid != null ? { politiquePubliqueId: safePid } : {}),
          interdependancesMatrice,
          partiesPrenantesMatrice,
          risquesMatrice,
          phase1SubmissionIds: { ...phase1SubmissionIdsRef.current },
        };
      },
      ensurePolitiqueLinked: () => politiqueRef.current?.ensurePolitiqueLinked?.(),
      getValidationCadrageSubmissionId: () => {
        const raw = phase1SubmissionIdsRef.current["validation-cadrage"];
        if (raw === undefined || raw === null || raw === "") return null;
        const n = Number(raw);
        return Number.isNaN(n) ? null : n;
      },
      recordPhase1SubmissionId: (activityKey, rawId) => {
        if (!activityKey || rawId === undefined || rawId === null || rawId === "") return;
        const n = Number(rawId);
        if (Number.isNaN(n)) return;
        phase1SubmissionIdsRef.current = {
          ...phase1SubmissionIdsRef.current,
          [activityKey]: n,
        };
      },
      getPhase1SubmissionIdsSnapshot: () => ({ ...phase1SubmissionIdsRef.current }),
      hasNoValidationChangesSinceBaseline: () => {
        const p = buildValidationPayload();
        const cur = stableValidationSaveSignature({
          mergedNote: p.noteCadrage,
          politiquePubliqueId: p.politiquePubliqueId,
        });
        const base = baselineSaveSignatureRef.current;
        if (base == null) return false;
        return cur === base;
      },
      refreshValidationSaveBaseline: () => {
        const p = buildValidationPayload();
        baselineSaveSignatureRef.current = stableValidationSaveSignature({
          mergedNote: p.noteCadrage,
          politiquePubliqueId: p.politiquePubliqueId,
        });
      },
    }),
    [buildValidationPayload, interdependancesMatrice, partiesPrenantesMatrice, risquesMatrice]
  );

  const setField = (key, value) => {
    const champKeys = new Set(VCD_CHAMP_APPLICATION_KEYS);
    const gouvKeys = new Set(VCD_GOUVERNANCE_KEYS);
    if (champKeys.has(key) && readOnlyChamp) return;
    if (gouvKeys.has(key) && readOnlyGouvernance) return;
    setNoteCadrage((prev) => ({ ...prev, [key]: value }));
  };

  const scrollToTop = () => {
    document.getElementById("sec-meta")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollUpLabel = "Remonter au sommaire";
  const scrollUpTitle = "Revenir en haut du formulaire";

  useEffect(() => {
    let scheduled = 0;

    const updateActiveFromScroll = () => {
      scheduled = 0;
      const root = layoutRootRef.current;
      if (!root) return;
      const sections = root.querySelectorAll(".vcs3-nav-target");
      if (!sections.length) return;

      const scEl = document.scrollingElement || document.documentElement;
      const viewH = window.innerHeight;
      const scrollTop = scEl.scrollTop ?? window.scrollY ?? 0;
      const scrollBottom = scrollTop + viewH;
      const docHeight = scEl.scrollHeight;

      if (scrollBottom >= docHeight - 8) {
        const last = sections[sections.length - 1];
        setActiveSection((p) => (p === last.id ? p : last.id));
        return;
      }

      const markerPx = Math.max(96, Math.min(viewH * 0.22, 168));
      let current = sections[0].id;
      sections.forEach((sec) => {
        if (sec.getBoundingClientRect().top <= markerPx) current = sec.id;
      });
      setActiveSection((p) => (p === current ? p : current));
    };

    const onScrollOrResize = () => {
      if (!scheduled) scheduled = requestAnimationFrame(updateActiveFromScroll);
    };

    updateActiveFromScroll();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    const rootEl = layoutRootRef.current;
    const ro =
      rootEl && typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            onScrollOrResize();
          })
        : null;
    if (rootEl && ro) ro.observe(rootEl);

    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      ro?.disconnect();
      if (scheduled) cancelAnimationFrame(scheduled);
    };
  }, []);

  return (
    <div className="vcs3-container" ref={layoutRootRef}>
      <style>{`
        .vcs3-container {
          padding-top: 20px;
          display: flex;
          gap: 40px;
          align-items: flex-start;
          scroll-behavior: smooth;
        }

        .vcs3-sidebar {
          width: 250px;
          position: sticky;
          top: 100px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 20px;
          flex-shrink: 0;
          box-shadow: 0 4px 15px rgba(0,0,0,0.03);
        }

        .vcs3-sidebar-title {
          font-size: 12px;
          font-weight: 700;
          color: #64748b;
          margin: 0 0 16px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .vcs3-nav-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .vcs3-nav-link {
          font-size: 13px;
          font-weight: 500;
          color: #475569;
          text-decoration: none;
          padding: 10px 12px;
          border-radius: 8px;
          display: block;
          transition: all 0.2s;
          cursor: pointer;
          border-left: 3px solid transparent;
        }

        .vcs3-nav-link:hover {
          background: #e2e8f0;
          color: #0f172a;
        }

        .vcs3-nav-link.active {
          background: #ffffff;
          color: #16a34a;
          font-weight: 700;
          border-left: 3px solid #16a34a;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }

        .vcs3-form-area {
          flex: 1;
          min-width: 0;
        }

        .vcs3-meta-wrap {
          scroll-margin-top: 100px;
          margin-bottom: 8px;
        }

        .vcs3-section {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 32px;
          margin-bottom: 32px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.02);
          scroll-margin-top: 100px;
        }

        .vcs3-section-title {
          font-size: 18px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 24px 0;
          padding-bottom: 12px;
          border-bottom: 2px solid #f8fafc;
        }

        .vcs3-prob-desc {
          font-size: 14px;
          color: #475569;
          line-height: 1.6;
          margin: 0 0 16px 0;
        }

        .vcs3-prob-actions {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .vcs3-prob-status {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 600;
          padding: 6px 12px;
          border-radius: 999px;
        }

        .vcs3-prob-status--empty {
          background: #f1f5f9;
          color: #64748b;
        }

        .vcs3-prob-status--partial {
          background: #fff7ed;
          color: #c2410c;
        }

        .vcs3-prob-status--complete {
          background: #eaf4eb;
          color: #166534;
        }

        .vcs3-btn-prob {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 12px 22px;
          border-radius: 10px;
          border: 1px solid #16a34a;
          background: #ffffff;
          color: #00402f;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
        }

        .vcs3-btn-prob:hover {
          background: #f0fdf4;
          box-shadow: 0 4px 12px rgba(22, 163, 74, 0.15);
        }

        .vcs3-btn-prob:disabled {
          opacity: 0.55;
          cursor: not-allowed;
          box-shadow: none;
        }

        .vcs3-field-group {
          margin-bottom: 24px;
        }
        .vcs3-field-group:last-child {
          margin-bottom: 0;
        }

        .vcs3-label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          color: #334155;
          margin-bottom: 10px;
          line-height: 1.5;
        }

        .vcs3-textarea, .vcs3-input {
          width: 100%;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          padding: 14px 16px;
          font-size: 14px;
          color: #0f172a;
          background: #f8fafc;
          transition: all 0.2s;
          font-family: inherit;
          box-sizing: border-box;
        }

        .vcs3-textarea:focus, .vcs3-input:focus {
          outline: none;
          border-color: #16a34a;
          background: #ffffff;
          box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1);
        }

        .vcs3-textarea {
          min-height: 120px;
          resize: vertical;
          line-height: 1.5;
        }

        .vcs3-textarea:disabled, .vcs3-input:disabled {
          background: #f1f5f9;
          color: #64748b;
          cursor: not-allowed;
        }

        .vcs3-save-action {
          display: flex;
          justify-content: flex-end;
          margin-top: 20px;
          margin-bottom: 20px;
        }

        .vcs3-btn-save {
          background: #00402f;
          color: white;
          border: none;
          padding: 14px 28px;
          border-radius: 30px;
          font-size: 15px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 10px;
          cursor: pointer;
          box-shadow: 0 6px 20px rgba(0, 64, 47, 0.25);
          transition: all 0.2s;
        }
        .vcs3-btn-save:hover:not(:disabled) {
          background: #064e3b;
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(0, 64, 47, 0.35);
        }
        .vcs3-btn-save:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .politique-pp-block.vcs3-section {
          padding-bottom: 28px;
        }

        @media (max-width: 1024px) {
          .vcs3-container {
            flex-direction: column;
            gap: 24px;
          }

          .vcs3-sidebar {
            width: 100%;
            position: static;
            top: auto;
          }

          .vcs3-nav-list {
            flex-direction: row;
            flex-wrap: wrap;
            gap: 8px;
          }

          .vcs3-nav-link {
            border-left: none;
            border-bottom: 3px solid transparent;
            padding: 8px 12px;
          }

          .vcs3-nav-link.active {
            border-left: none;
            border-bottom-color: #16a34a;
          }

          .vcs3-section {
            padding: 20px 16px;
            scroll-margin-top: 80px;
          }

          .vcs3-meta-wrap {
            scroll-margin-top: 80px;
          }

          .vcs3-save-action {
            justify-content: stretch;
          }

          .vcs3-btn-save {
            width: 100%;
            justify-content: center;
          }
        }

        @media (max-width: 640px) {
          .vcs3-section-title {
            font-size: 16px;
          }

          .vcs3-nav-link {
            font-size: 12px;
          }
        }
      `}</style>

      <div className="vcs3-sidebar">
        <h3 className="vcs3-sidebar-title">Sommaire</h3>
        <ul className="vcs3-nav-list">
          <li>
            <a href="#sec-meta" className={`vcs3-nav-link ${activeSection === "sec-meta" ? "active" : ""}`}>
              Politique publique
            </a>
          </li>
          {showProblematiquesBlock ? (
            <li>
              <a
                href="#sec-problematiques"
                className={`vcs3-nav-link ${activeSection === "sec-problematiques" ? "active" : ""}`}
              >
                Objectifs / problématiques
              </a>
            </li>
          ) : null}
          <li>
            <a href="#sec-5" className={`vcs3-nav-link ${activeSection === "sec-5" ? "active" : ""}`}>
              Champ d&apos;application
            </a>
          </li>
          <li>
            <a href="#sec-6" className={`vcs3-nav-link ${activeSection === "sec-6" ? "active" : ""}`}>
              Interdépendances
            </a>
          </li>
          <li>
            <a href="#sec-7" className={`vcs3-nav-link ${activeSection === "sec-7" ? "active" : ""}`}>
              Mise en œuvre et gouvernance
            </a>
          </li>
          <li>
            <a href="#sec-8" className={`vcs3-nav-link ${activeSection === "sec-8" ? "active" : ""}`}>
              Parties prenantes
            </a>
          </li>
          <li>
            <a href="#sec-risques" className={`vcs3-nav-link ${activeSection === "sec-risques" ? "active" : ""}`}>
              Risques
            </a>
          </li>
        </ul>
      </div>

      <div className="vcs3-form-area">
        <div className="vcs3-meta-wrap">
          <PolitiquePubliqueBlock
            key={String(initialPayloadKey ?? "default")}
            ref={politiqueRef}
            readOnly={false}
            initialPolitiquePubliqueId={initialPolitiquePubliqueId}
            idPrefix="validation-cadrage"
            sectionClassName="vcs3-section"
            onContextLoaded={onPolitiqueContext}
            onPolitiqueIdChange={handlePolitiqueIdChange}
          />
        </div>

        <NoteCorpsFields
          note={noteCadrage}
          setField={setField}
          readOnlyChamp={readOnlyChamp}
          readOnlyGouvernance={readOnlyGouvernance}
          readOnlyProblematiques={false}
          readOnlyInterdependances={false}
          readOnlyPartiesPrenantes={false}
          readOnlyRisques={false}
          mergedNoteForProbStatus={statusSnapshotNote}
          interdependancesMatrice={interdependancesMatrice}
          partiesPrenantesMatrice={partiesPrenantesMatrice}
          risquesMatrice={risquesMatrice}
          showProblematiquesBlock={showProblematiquesBlock}
          onOpenProblematiques={showProblematiquesBlock ? handleOpenProblematiques : undefined}
          onOpenInterdependances={canWrite ? handleOpenInterdependances : undefined}
          onOpenPartiesPrenantes={canWrite ? handleOpenPartiesPrenantes : undefined}
          onOpenRisques={canWrite ? handleOpenRisques : undefined}
        />

        <div className="vcs3-save-action">
          <button type="button" className="vcs3-btn-save" onClick={scrollToTop} title={scrollUpTitle}>
            <ArrowUp size={18} aria-hidden />
            {scrollUpLabel}
          </button>
        </div>
      </div>
    </div>
  );
});

export default ValidationCadrageStep3;
