import { FORMALISATION_FORM_STYLES } from "../../../phase2/activities/formalisation/formalisationFormStyles";

/** Réutilise le gabarit formalisation + bouton Partiellement. */
export const CHECKLIST_FORM_STYLES = `${FORMALISATION_FORM_STYLES}
  /* Non sélectionné : même style neutre que Oui/Non (classe de base .frm-ouinon-btn). */
  .frm-ouinon-btn--partiel:has(input:checked) {
    border-color: #d97706;
    background: #fef3c7;
    color: #92400e;
    box-shadow: 0 0 0 2px rgba(217, 119, 6, 0.2);
  }
  .frm-principe-badge {
    display: inline-block;
    margin-bottom: 12px;
    padding: 6px 12px;
    border-radius: 8px;
    background: #eaf4eb;
    color: #00402f;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
`;
