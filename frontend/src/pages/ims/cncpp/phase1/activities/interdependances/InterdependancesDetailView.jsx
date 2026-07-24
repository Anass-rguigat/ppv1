import React, { useMemo } from "react";
import { GitMerge } from "lucide-react";
import {
  cncppEntryDepartment,
  cncppEntryDescription,
  cncppEntryLabel,
  cncppEntryLinkType,
} from "../../../../../../ims/cncppMatrixAdapters";
import { mergePolicyMeta } from "../_shared/phase1DetailViewPrimitives";
import {
  CncppVerifyRow,
  CncppVerifySection,
  CncppVerifyView,
} from "../_shared/CncppVerifyViewComponents";
import CncppInterdependancesMatrixPreview from "../_shared/CncppInterdependancesMatrixPreview";
import PolitiquePubliquePolicyDetailView from "../politiques-publiques/PolitiquePubliquePolicyDetailView";
import { resolveIntitulePolitique } from "../policyMetaConstants";

const LINK_TYPE_LABELS = {
  synergie: "Synergie",
  complementarite: "Complémentarité",
  neutralite: "Neutralité",
  chevauchement: "Chevauchement",
};

function normalizeEntries(payload) {
  const ent = payload?.entries;
  if (!Array.isArray(ent) || ent.length === 0) {
    return [{ id: "e0", label: "", department: "", linkType: "", description: "" }];
  }
  return ent;
}

function displayLinkType(entry) {
  const raw = String(entry?.natureLien || entry?.linkType || "").trim();
  if (LINK_TYPE_LABELS[raw]) return LINK_TYPE_LABELS[raw];
  const slug = cncppEntryLinkType(entry);
  return LINK_TYPE_LABELS[slug] || raw || "—";
}

/**
 * @param {{ payload: object, omitPolicyHero?: boolean, politiqueShowHeader?: boolean }} props
 */
export default function InterdependancesDetailView({
  payload,
  omitPolicyHero = false,
  politiqueShowHeader = true,
}) {
  const pm = useMemo(() => mergePolicyMeta(payload), [payload]);
  const entries = useMemo(() => normalizeEntries(payload), [payload]);
  const pol = payload?.politique;
  const displayTitle =
    String(pol?.title ?? "").trim() ||
    String(resolveIntitulePolitique(pm) || pm.intitulePolitique || "").trim() ||
    "Politique non renseignée";

  const showPolitique = !omitPolicyHero;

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
        <strong>{entries.length}</strong> lien{entries.length > 1 ? "s" : ""} d&apos;interdépendance documenté
        {entries.length > 1 ? "s" : ""}
      </p>

      <CncppInterdependancesMatrixPreview entries={entries} />

      <div className="pp-verify-sections">
        {entries.map((e, index) => (
          <CncppVerifySection key={String(e.id ?? index)} icon={GitMerge} title={`Interdépendance ${index + 1}`}>
            <CncppVerifyRow label="Politique sectorielle" value={cncppEntryLabel(e)} />
            <CncppVerifyRow label="Département ministériel" value={cncppEntryDepartment(e)} />
            <CncppVerifyRow label="Nature du lien" value={displayLinkType(e)} />
            <CncppVerifyRow label="Description (portail public)" value={cncppEntryDescription(e)} />
          </CncppVerifySection>
        ))}
      </div>
    </CncppVerifyView>
  );
}
