import React, { useMemo } from "react";
import { Crosshair, History, ShieldAlert, Target } from "lucide-react";
import { mergePolicyMeta } from "../_shared/phase1DetailViewPrimitives";
import {
  CncppVerifyRow,
  CncppVerifySection,
  CncppVerifyView,
} from "../_shared/CncppVerifyViewComponents";
import PolitiquePubliquePolicyDetailView from "../politiques-publiques/PolitiquePubliquePolicyDetailView";
import { emptyProblematiquesContenu, resolveIntitulePolitique } from "../policyMetaConstants";

function normalizeContenu(payload) {
  const raw = payload?.contenu;
  const base = emptyProblematiquesContenu();
  if (raw && typeof raw === "object") {
    return { ...base, ...raw };
  }
  return base;
}

export default function ProblematiquesDetailView({
  payload,
  showPolitique = true,
  politiqueShowHeader = true,
}) {
  const pm = useMemo(() => mergePolicyMeta(payload), [payload]);
  const contenu = useMemo(() => normalizeContenu(payload), [payload]);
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
        <CncppVerifySection icon={Target} title="Énoncé de l'enjeu">
          <CncppVerifyRow
            label="Problème, situation ou évolution nécessitant une politique publique"
            value={contenu.enonceProbleme}
          />
          <CncppVerifyRow
            label="Éléments justifiant la nécessité d'une intervention publique"
            value={contenu.enonceJustification}
          />
          <CncppVerifyRow label="Principales causes du problème" value={contenu.enonceCauses} />
        </CncppVerifySection>

        <CncppVerifySection icon={History} title="Interventions passées">
          <CncppVerifyRow
            label="Interventions ou politiques déjà engagées sur ce sujet"
            value={contenu.interventionsDeja}
          />
          {contenu.interventionsDeja === "Oui" ? (
            <CncppVerifyRow label="Lesquelles" value={contenu.interventionsLesquelles} />
          ) : null}
          <CncppVerifyRow
            label="Pourquoi ces interventions sont-elles jugées insuffisantes"
            value={contenu.interventionsInsuffisances}
          />
        </CncppVerifySection>

        <CncppVerifySection icon={ShieldAlert} title="Conséquences de l'inaction">
          <CncppVerifyRow label="Impacts possibles en l'absence d'intervention" value={contenu.consequencesImpacts} />
          <CncppVerifyRow label="Importance d'agir" value={contenu.consequencesImportanceAgir} />
          <CncppVerifyRow label="Degré d'urgence" value={contenu.consequencesUrgence} />
        </CncppVerifySection>

        <CncppVerifySection icon={Crosshair} title="Objectifs principaux">
          <CncppVerifyRow label="Objectif principal de la politique publique" value={contenu.objectifPrincipalPolitique} />
          <CncppVerifyRow label="Principaux objectifs spécifiques" value={contenu.objectifsSpecifiques} />
          <CncppVerifyRow label="Résultats attendus" value={contenu.resultatsAttendus} />
        </CncppVerifySection>
      </div>
    </CncppVerifyView>
  );
}
