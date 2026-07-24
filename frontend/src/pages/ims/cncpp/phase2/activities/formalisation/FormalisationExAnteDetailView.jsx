import React, { useMemo } from "react";
import { ClipboardList } from "lucide-react";
import { mergePolicyMeta } from "../../../phase1/activities/_shared/phase1DetailViewPrimitives";
import {
  CncppVerifyRow,
  CncppVerifySection,
  CncppVerifyView,
} from "../../../phase1/activities/_shared/CncppVerifyViewComponents";
import PolitiquePubliquePolicyDetailView from "../../../phase1/activities/politiques-publiques/PolitiquePubliquePolicyDetailView";
import { resolveIntitulePolitique } from "../../../phase1/activities/policyMetaConstants";
import { FORMALISATION_EX_ANTE_QUESTIONS } from "./formalisationStep4Data";
import { pickFormalisationContenu } from "./formalisationElaborationBridge";

/**
 * @param {{ payload: object, showPolitique?: boolean, politiqueShowHeader?: boolean }} props
 * `payload` doit être le résultat de `phase1DetailDisplayPayload(detail)`.
 */
export default function FormalisationExAnteDetailView({
  payload,
  showPolitique = true,
  politiqueShowHeader = true,
}) {
  const pm = useMemo(() => mergePolicyMeta(payload), [payload]);
  const contenu = useMemo(() => pickFormalisationContenu(payload?.contenu), [payload?.contenu]);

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

      <p className="pp-verify-summary">
        <strong>{FORMALISATION_EX_ANTE_QUESTIONS.length}</strong> question
        {FORMALISATION_EX_ANTE_QUESTIONS.length > 1 ? "s" : ""} d&apos;évaluation ex ante documentée
        {FORMALISATION_EX_ANTE_QUESTIONS.length > 1 ? "s" : ""}
      </p>

      <div className="pp-verify-sections">
        {FORMALISATION_EX_ANTE_QUESTIONS.map((q, index) => {
          const ouiNon = String(contenu[`${q.id}OuiNon`] ?? "").trim();
          const commentaires = String(contenu[`${q.id}Commentaires`] ?? "").trim();
          return (
            <CncppVerifySection key={q.id} icon={ClipboardList} title={`Question ${index + 1}`}>
              <CncppVerifyRow label={q.text} value={ouiNon} />
              <CncppVerifyRow label="Réponses / commentaires" value={commentaires} />
            </CncppVerifySection>
          );
        })}
      </div>
    </CncppVerifyView>
  );
}
