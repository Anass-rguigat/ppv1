import React, { useMemo } from "react";
import { BadgeCheck, ChartColumn, ClipboardList, MapPin, MessageSquare, Users } from "lucide-react";
import { mergePolicyMeta } from "../../../phase1/activities/_shared/phase1DetailViewPrimitives";
import {
  CncppVerifyCollapse,
  CncppVerifySection,
  CncppVerifyView,
} from "../../../phase1/activities/_shared/CncppVerifyViewComponents";
import PolitiquePubliquePolicyDetailView from "../../../phase1/activities/politiques-publiques/PolitiquePubliquePolicyDetailView";
import { resolveIntitulePolitique } from "../../../phase1/activities/policyMetaConstants";
import {
  CHECKLIST_ADOPTION_PRINCIPLES,
  CHECKLIST_REPONSE_OPTIONS,
} from "./checklistStep4Data";
import { pickChecklistAdoptionContenu } from "./checklistAdoptionBridge";

const CHECKLIST_VERIFY_CSS = `
  .chk-verify-rows .pp-verify-row-label {
    flex: 0 0 50%;
    max-width: 50%;
  }

  .chk-verify-rows .pp-verify-row-value {
    flex: 0 0 50%;
    max-width: 50%;
  }

  .chk-verify-rows .pp-verify-row-label--question {
    text-transform: none;
    font-size: 14px;
    font-weight: 600;
    letter-spacing: normal;
    color: #0f172a;
    line-height: 1.55;
  }

  .chk-verify-question-block {
    border-bottom: 1px solid #f1f5f9;
  }

  .chk-verify-question-block:last-child {
    border-bottom: none;
  }

  .chk-verify-question-block .pp-verify-row:last-child {
    border-bottom: none;
  }

  .chk-verify-reponse-badge {
    display: inline-flex;
    align-items: center;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 700;
    color: #166534;
    background: #ecfdf5;
    border: 1px solid #bbf7d0;
  }

  @media (max-width: 768px) {
    .chk-verify-rows .pp-verify-row {
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
    }

    .chk-verify-rows .pp-verify-row-label,
    .chk-verify-rows .pp-verify-row-value {
      flex: none;
      max-width: 100%;
      width: 100%;
    }
  }
`;

const PRINCIPLE_ICONS = {
  principe1: BadgeCheck,
  principe2: ChartColumn,
  principe3: MapPin,
  principe4: Users,
  principe5: MessageSquare,
};

function ChecklistVerifyRow({ label, value, questionLabel = false, badge = false }) {
  const text = String(value ?? "").trim();

  return (
    <div className="pp-verify-row">
      <span
        className={`pp-verify-row-label${questionLabel ? " pp-verify-row-label--question" : ""}`}
      >
        {label}
      </span>
      {badge ? (
        <span className={`pp-verify-row-value${text ? "" : " pp-verify-row-value--empty"}`}>
          {text ? <span className="chk-verify-reponse-badge">{text}</span> : "Non renseigné"}
        </span>
      ) : (
        <span className={`pp-verify-row-value${text ? "" : " pp-verify-row-value--empty"}`}>
          {text || "Non renseigné"}
        </span>
      )}
    </div>
  );
}

function ChecklistVerifyQuestion({ q, index, contenu }) {
  const reponse = String(contenu[`${q.id}Reponse`] ?? "").trim();
  const commentaires = String(contenu[`${q.id}Commentaires`] ?? "").trim();
  const displayReponse = CHECKLIST_REPONSE_OPTIONS.includes(reponse) ? reponse : "";

  return (
    <div className="chk-verify-question-block">
      <ChecklistVerifyRow
        label={`${index + 1}. ${q.text}`}
        value={displayReponse}
        questionLabel
        badge
      />
      <ChecklistVerifyRow label="Réponses / commentaires" value={commentaires} />
    </div>
  );
}

function PrincipleQuestions({ principe, contenu }) {
  return (
    <div className="chk-verify-rows">
      {principe.questions.map((q, index) => (
        <ChecklistVerifyQuestion key={q.id} q={q} index={index} contenu={contenu} />
      ))}
    </div>
  );
}

/**
 * @param {{ payload: object, omitPolicyHero?: boolean, showPolitique?: boolean, politiqueShowHeader?: boolean, useCollapsiblePrinciples?: boolean }} props
 */
export default function ChecklistAdoptionDetailView({
  payload,
  omitPolicyHero = false,
  showPolitique,
  politiqueShowHeader = true,
  useCollapsiblePrinciples = false,
}) {
  const showPol = showPolitique ?? !omitPolicyHero;
  const pm = useMemo(() => mergePolicyMeta(payload), [payload]);
  const contenu = useMemo(() => pickChecklistAdoptionContenu(payload?.contenu), [payload?.contenu]);

  const pol = payload?.politique;
  const displayTitle =
    String(pol?.title ?? "").trim() ||
    String(resolveIntitulePolitique(pm) || pm.intitulePolitique || "").trim() ||
    "Politique non renseignée";

  const questionCount = CHECKLIST_ADOPTION_PRINCIPLES.reduce((n, p) => n + p.questions.length, 0);

  const principlesBody = CHECKLIST_ADOPTION_PRINCIPLES.map((principe, pi) => {
    const Icon = PRINCIPLE_ICONS[principe.id] ?? ClipboardList;

    if (useCollapsiblePrinciples) {
      return (
        <CncppVerifyCollapse
          key={principe.id}
          id={`chk-${principe.id}`}
          icon={Icon}
          title={principe.title}
          defaultOpen={pi === 0}
        >
          <PrincipleQuestions principe={principe} contenu={contenu} />
        </CncppVerifyCollapse>
      );
    }

    return (
      <CncppVerifySection key={principe.id} icon={Icon} title={principe.title}>
        <PrincipleQuestions principe={principe} contenu={contenu} />
      </CncppVerifySection>
    );
  });

  return (
    <CncppVerifyView>
      <style>{CHECKLIST_VERIFY_CSS}</style>
      {showPol ? (
        <div className="pp-verify-politique">
          <PolitiquePubliquePolicyDetailView
            policyMeta={pm}
            title={displayTitle}
            showHeader={politiqueShowHeader}
          />
        </div>
      ) : null}

      <p className="pp-verify-summary">
        <strong>{CHECKLIST_ADOPTION_PRINCIPLES.length}</strong> principes —{" "}
        <strong>{questionCount}</strong> questions documentées
      </p>

      {useCollapsiblePrinciples ? (
        <div className="pp-verify-collapses">{principlesBody}</div>
      ) : (
        <div className="pp-verify-sections">{principlesBody}</div>
      )}
    </CncppVerifyView>
  );
}
