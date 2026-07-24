import React, { useMemo, useState } from "react";
import {
  Crosshair,
  GitMerge,
  History,
  MapPin,
  Settings2,
  ShieldAlert,
  Target,
  Users,
} from "lucide-react";
import "../../../_shared/activity/cncppActivityPages.css";
import { mergePolicyMeta } from "../_shared/phase1DetailViewPrimitives";
import {
  CncppVerifyCollapse,
  CncppVerifyRow,
  CncppVerifySection,
  CncppVerifyView,
} from "../_shared/CncppVerifyViewComponents";
import InterdependancesDetailView from "../interdependances/InterdependancesDetailView";
import PartiesPrenantesDetailView from "../parties-prenantes/PartiesPrenantesDetailView";
import PolitiquePubliquePolicyDetailView from "../politiques-publiques/PolitiquePubliquePolicyDetailView";
import RisquesDetailView from "../risques/RisquesDetailView";
import { resolveIntitulePolitique } from "../policyMetaConstants";
import { pickProblematiquesContenu } from "../validationProblematiquesBridge";
import { VCD_NOTE_SECTIONS } from "./validationCadrageDetailSchema";

const PROBLEMATIQUE_SECTION_IDS = new Set(["enjeu", "interventions", "consequences", "objectifs"]);

const PROB_SECTION_ICONS = {
  enjeu: Target,
  interventions: History,
  consequences: ShieldAlert,
  objectifs: Crosshair,
};

const VCD_CHAMP_SECTION = VCD_NOTE_SECTIONS.find((s) => s.id === "champ");
const VCD_GOUVERNANCE_SECTION = VCD_NOTE_SECTIONS.find((s) => s.id === "gouvernance");

function normalizeNotesFromPayload(payload) {
  if (!payload || typeof payload !== "object") return [{ id: "0", row: {} }];
  const multi = payload.notesCadrage;
  if (Array.isArray(multi) && multi.length > 0) {
    return multi.map((row, i) => ({
      id: typeof row?.id === "string" && row.id ? row.id : `note-${i}`,
      row: typeof row === "object" && row ? row : {},
    }));
  }
  if (payload.noteCadrage && typeof payload.noteCadrage === "object") {
    return [{ id: "note-0", row: payload.noteCadrage }];
  }
  return [{ id: "note-0", row: {} }];
}

function countNoteFields(noteRow) {
  let filled = 0;
  let total = 0;
  for (const sec of VCD_NOTE_SECTIONS) {
    for (const r of sec.rows) {
      if (r.when && !r.when(noteRow)) continue;
      total += 1;
      if (String(noteRow[r.key] ?? "").trim()) filled += 1;
    }
  }
  return { filled, total };
}

function VerifySectionRows({ noteRow, sec }) {
  const visibleRows = sec.rows.filter((r) => !r.when || r.when(noteRow));
  if (!visibleRows.length) return null;
  return visibleRows.map((r) => (
    <CncppVerifyRow key={r.key} label={r.label} value={noteRow[r.key]} />
  ));
}

/**
 * Contenu lecture seule — note de cadrage avec sections repliables.
 * @param {object} props
 * @param {object} props.payload
 * @param {boolean} [props.politiqueShowHeader=true] — panneau complet (vérif.) ou méta inline (fiche détail).
 * @param {boolean} [props.showProgress=false] — bandeau de complétion (fiche détail).
 * @param {string} [props.collapseIdPrefix="vcv"]
 */
export default function ValidationCadrageVerificationSummary({
  payload,
  politiqueShowHeader = true,
  showProgress = false,
  collapseIdPrefix = "vcv",
}) {
  const pm = useMemo(() => mergePolicyMeta(payload), [payload]);
  const notes = useMemo(() => normalizeNotesFromPayload(payload), [payload]);
  const [noteIdx, setNoteIdx] = useState(0);
  const safeIdx = Math.min(noteIdx, Math.max(0, notes.length - 1));
  const noteRow = notes[safeIdx]?.row ?? {};

  const probPicked = useMemo(() => pickProblematiquesContenu(noteRow), [noteRow]);
  const { filled: filledCount, total: totalAnswerable } = useMemo(
    () => countNoteFields(noteRow),
    [noteRow]
  );

  const pol = payload?.politique;
  const displayTitle =
    String(pol?.title ?? "").trim() ||
    String(resolveIntitulePolitique(pm) || pm.intitulePolitique || "").trim() ||
    "Politique non renseignée";

  const probSections = VCD_NOTE_SECTIONS.filter((s) => PROBLEMATIQUE_SECTION_IDS.has(s.id));

  const champSectionInner = VCD_CHAMP_SECTION ? (
    <VerifySectionRows noteRow={noteRow} sec={VCD_CHAMP_SECTION} />
  ) : null;
  const gouvernanceInner = VCD_GOUVERNANCE_SECTION ? (
    <VerifySectionRows noteRow={noteRow} sec={VCD_GOUVERNANCE_SECTION} />
  ) : null;

  const entries = payload?.interdependancesMatrice?.entries;
  const parties = payload?.partiesPrenantesMatrice?.parties;
  const risques = payload?.risquesMatrice?.risques;
  const showInter =
    Array.isArray(entries) &&
    entries.some(
      (e) =>
        String(e?.nomPolitiqueExistante ?? "").trim() ||
        String(e?.descriptionInterdependance ?? "").trim()
    );
  const showPP = Array.isArray(parties) && parties.some((p) => String(p?.nom ?? "").trim());
  const showRisques =
    Array.isArray(risques) &&
    risques.some(
      (r) => String(r?.descriptionPolitique ?? "").trim() || String(r?.categorie ?? "").trim()
    );

  const hasProbContent = probSections.some((sec) => {
    const visibleRows = sec.rows.filter((r) => !r.when || r.when(probPicked));
    return visibleRows.some((r) => String(probPicked[r.key] ?? "").trim());
  });

  const probHint = politiqueShowHeader
    ? "Aperçu des problématiques et objectifs liés à cette politique (fiche Problématiques). Ils ne sont pas réenregistrés dans la validation du cadrage."
    : "Données de la fiche Problématiques liées à cette politique publique (affichage dans la validation du cadrage ; historique propre à OBJ).";

  const notePickerId = `${collapseIdPrefix}-note-select`;

  const collapsibleBody = (
    <>
      {notes.length > 1 ? (
        <div className="pp-verify-note-picker">
          <label htmlFor={notePickerId}>Saisie du corps à afficher</label>
          <select
            id={notePickerId}
            value={safeIdx}
            onChange={(e) => setNoteIdx(Number(e.target.value))}
          >
            {notes.map((n, i) => (
              <option key={n.id} value={i}>
                Saisie {i + 1}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <div className="pp-verify-collapses">
        {hasProbContent || probSections.length ? (
          <CncppVerifyCollapse
            id={`${collapseIdPrefix}-prob`}
            icon={Target}
            title="Problématiques et objectifs"
            defaultOpen
            hint={probHint}
          >
            <div className="pp-verify-sections">
              {probSections.map((sec) => {
                const visibleRows = sec.rows.filter((r) => !r.when || r.when(probPicked));
                if (!visibleRows.length) return null;
                const Icon = PROB_SECTION_ICONS[sec.id] ?? Target;
                return (
                  <CncppVerifySection key={sec.id} icon={Icon} title={sec.title}>
                    {visibleRows.map((r) => (
                      <CncppVerifyRow key={r.key} label={r.label} value={probPicked[r.key]} />
                    ))}
                  </CncppVerifySection>
                );
              })}
            </div>
          </CncppVerifyCollapse>
        ) : null}

        {champSectionInner ? (
          <CncppVerifyCollapse
            id={`${collapseIdPrefix}-champ`}
            icon={MapPin}
            title={VCD_CHAMP_SECTION.title}
          >
            {champSectionInner}
          </CncppVerifyCollapse>
        ) : null}

        {showInter ? (
          <CncppVerifyCollapse
            id={`${collapseIdPrefix}-m-inter`}
            icon={GitMerge}
            title="Interdépendances (matrice)"
          >
            <InterdependancesDetailView omitPolicyHero payload={{ entries }} />
          </CncppVerifyCollapse>
        ) : null}

        {gouvernanceInner ? (
          <CncppVerifyCollapse
            id={`${collapseIdPrefix}-gouvernance`}
            icon={Settings2}
            title={VCD_GOUVERNANCE_SECTION.title}
          >
            {gouvernanceInner}
          </CncppVerifyCollapse>
        ) : null}

        {showPP ? (
          <CncppVerifyCollapse
            id={`${collapseIdPrefix}-m-pp`}
            icon={Users}
            title="Parties prenantes (matrice)"
          >
            <PartiesPrenantesDetailView omitPolicyHero payload={{ parties }} />
          </CncppVerifyCollapse>
        ) : null}

        {showRisques ? (
          <CncppVerifyCollapse
            id={`${collapseIdPrefix}-m-risques`}
            icon={ShieldAlert}
            title="Risques (matrice)"
          >
            <RisquesDetailView omitPolicyHero payload={{ risques }} />
          </CncppVerifyCollapse>
        ) : null}
      </div>
    </>
  );

  if (politiqueShowHeader) {
    return (
      <>
        <div className="cg-verify-panel vcv-politique-panel">
          <PolitiquePubliquePolicyDetailView policyMeta={pm} title={displayTitle} />
        </div>
        <CncppVerifyView>{collapsibleBody}</CncppVerifyView>
        <style>{`
          .vcv-politique-panel {
            margin-bottom: 20px;
          }
        `}</style>
      </>
    );
  }

  return (
    <CncppVerifyView>
      <div className="pp-verify-politique">
        <PolitiquePubliquePolicyDetailView
          policyMeta={pm}
          title={displayTitle}
          showHeader={false}
        />
      </div>
      {showProgress ? (
        <p className="pp-verify-summary">
          Champs renseignés{notes.length > 1 ? " sur cette saisie" : ""} :{" "}
          <strong>{filledCount}</strong> / {totalAnswerable}
        </p>
      ) : null}
      {collapsibleBody}
    </CncppVerifyView>
  );
}

