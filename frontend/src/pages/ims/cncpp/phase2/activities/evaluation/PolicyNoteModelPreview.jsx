import React from "react";

/** Aperçu du modèle — mémorandum type U.S. Department of State (contenu et mise en page de référence). */
export default function PolicyNoteModelPreview() {
  return (
    <div
      className="eval-policy-note"
      role="img"
      aria-label="Aperçu du modèle de note : U.S. Department of State Memorandum"
    >
      <div className="eval-policy-note-inner">
        <header className="eval-policy-note-head">
          <p className="eval-memo-dept">U.S. DEPARTMENT OF STATE</p>
          <p className="eval-memo-type">MEMORANDUM</p>
        </header>

        <p className="eval-memo-meta">
          <strong>TO:</strong> Mr. Johnnie Carson, Assistant Secretary of State for African Affairs
        </p>
        <p className="eval-memo-meta">
          <strong>FROM:</strong> Tyler McDonald, Desk Officer – Cote d&apos;Ivoire
        </p>
        <p className="eval-memo-meta">
          <strong>DATE:</strong> February 20, 2013
        </p>
        <p className="eval-memo-meta eval-memo-meta-subject">
          <strong>SUBJECT:</strong> 2013 Prospective on Cote d&apos;Ivoire
        </p>

        <section className="eval-policy-section">
          <p className="eval-policy-section-title">
            <strong>Background:</strong>
          </p>
          <p className="eval-policy-body">
            Cote d&apos;Ivoire, a former French colony, had one of the most developed and promising economies in West
            Africa up until 1999, when a coup overthrew the democratically elected government. Later subsequent failed
            elections led to the break out of a civil war which divided the nation in two sides in 2002. This culminated
            into a disputed transfer of power in 2011 when former President Laurent Gbagbo refused to cede power after
            his election loss causing violent clashes between supporters of both sides. This crisis has left the country
            vulnerable as it attempts to reconcile the divided nation, reform the security sector and repair the economy.
            U.S. – Ivoirian relations have traditionally been friendly. The United States currently provides more than a
            quarter of the funding for UNCOI (United Nations Operation in Cote d&apos;Ivoire).
          </p>
        </section>

        <section className="eval-policy-section">
          <p className="eval-policy-section-title">
            <strong>U.S. Strategic Interests:</strong>
          </p>
          <p className="eval-policy-subhead">Global Governance:</p>
          <p className="eval-policy-body">
            The top priority in Africa is promoting good governance and democracy. It is important for the U.S. to
            support the democratically elected administration in support of the broader goals in the continent. A stable
            and democratic Cote d&apos;Ivoire is imperative to this mission. The instability and disputed transition of
            power sets a negative precedent for other African countries, who are...
          </p>
        </section>
      </div>
    </div>
  );
}
