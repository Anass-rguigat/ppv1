import React, { useMemo } from "react";
import {
  ChartColumn,
  Lightbulb,
  ListChecks,
  Scale,
  ScrollText,
  Search,
  Users,
} from "lucide-react";
import { mergePolicyMeta } from "../../../phase1/activities/_shared/phase1DetailViewPrimitives";
import {
  CncppVerifyRow,
  CncppVerifySection,
  CncppVerifyView,
} from "../../../phase1/activities/_shared/CncppVerifyViewComponents";
import PolitiquePubliquePolicyDetailView from "../../../phase1/activities/politiques-publiques/PolitiquePubliquePolicyDetailView";
import { resolveIntitulePolitique } from "../../../phase1/activities/policyMetaConstants";
import { EVALUATION_NOTE_SECTIONS } from "./evaluationStep4Data";
import { sanitizeEvaluationNoteContenu } from "./evaluationElaborationBridge";

const SECTION_ICONS = {
  "resume-executif": ScrollText,
  "analyse-situation": Search,
  proposition: Lightbulb,
  financement: Scale,
  "parties-prenantes": Users,
  "mise-en-oeuvre": ListChecks,
  "suivi-eval": ChartColumn,
};

function fieldVisible(field, contenu) {
  if (!field.showIf) return true;
  return String(contenu[field.showIf.key] ?? "").trim() === field.showIf.value;
}

function formatFieldValue(field, contenu) {
  const raw = contenu[field.key];
  if (field.type === "ouiNon") {
    return String(raw ?? "").trim();
  }
  return raw;
}

/**
 * @param {{ payload: object, showPolitique?: boolean, politiqueShowHeader?: boolean }} props
 * `payload` doit être le résultat de `phase1DetailDisplayPayload(detail)`.
 */
export default function EvaluationNoteDetailView({
  payload,
  showPolitique = true,
  politiqueShowHeader = true,
}) {
  const pm = useMemo(() => mergePolicyMeta(payload), [payload]);
  const contenu = useMemo(
    () => sanitizeEvaluationNoteContenu(payload?.contenu),
    [payload?.contenu]
  );

  const pol = payload?.politique;
  const displayTitle =
    String(pol?.title ?? "").trim() ||
    String(resolveIntitulePolitique(pm) || pm.intitulePolitique || "").trim() ||
    "Politique non renseignée";

  return (
    <CncppVerifyView>
      {showPolitique ? (
        <div className="pp-verify-politique">
          <PolitiquePubliquePolicyDetailView
            policyMeta={pm}
            title={displayTitle}
            showHeader={politiqueShowHeader}
          />
        </div>
      ) : null}

      <div className="pp-verify-sections">
        {EVALUATION_NOTE_SECTIONS.map((section) => {
          const visibleFields = section.fields.filter((f) => fieldVisible(f, contenu));
          if (visibleFields.length === 0) return null;
          const Icon = SECTION_ICONS[section.id] ?? ScrollText;
          return (
            <CncppVerifySection key={section.id} icon={Icon} title={section.title}>
              {visibleFields.map((field) => (
                <CncppVerifyRow
                  key={field.key}
                  label={field.label}
                  value={formatFieldValue(field, contenu)}
                />
              ))}
            </CncppVerifySection>
          );
        })}
      </div>
    </CncppVerifyView>
  );
}
