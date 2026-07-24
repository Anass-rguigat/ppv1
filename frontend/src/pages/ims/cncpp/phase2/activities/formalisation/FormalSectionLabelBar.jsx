import React from "react";

function LabelRail({ children, stacked }) {
  return (
    <div className="formal-label-rail">
      <span className="formal-label-rail-line" aria-hidden />
      <span className="formal-label-rail-dot" aria-hidden />
      <div className={`formal-label-rail-text${stacked ? " formal-label-rail-text--stacked" : ""}`}>
        {children}
      </div>
      <span className="formal-label-rail-dot" aria-hidden />
      <span className="formal-label-rail-line" aria-hidden />
    </div>
  );
}

export function FormalOptionsSectionLabel() {
  return (
    <LabelRail stacked>
      <span>Liste des options de</span>
      <span>mesures</span>
    </LabelRail>
  );
}

export function FormalProcessSectionLabel() {
  return (
    <LabelRail>
      <span>Processus de priorisation des options</span>
    </LabelRail>
  );
}

/** @deprecated Utiliser les libellés par section dans FormalisationStep1 */
export default function FormalSectionLabelBar() {
  return (
    <div className="formal-flow-labels" role="presentation">
      <div className="formal-label-rail-slot formal-label-rail-slot--options">
        <FormalOptionsSectionLabel />
      </div>
      <span className="formal-flow-label-spacer" aria-hidden />
      <div className="formal-label-rail-slot formal-label-rail-slot--process">
        <FormalProcessSectionLabel />
      </div>
    </div>
  );
}
