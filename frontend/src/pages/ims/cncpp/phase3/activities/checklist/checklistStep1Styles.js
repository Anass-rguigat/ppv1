/** Styles étape 1 — checklist assurance qualité et convergence. */
export const CHECKLIST_STEP1_STYLES = `
  .checklist-step1-layout {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .checklist-step1-main {
    display: flex;
    align-items: stretch;
    gap: 20px;
    min-height: 420px;
  }

  .checklist-step1-left {
    flex: 0 0 38%;
    min-width: 300px;
    max-width: 480px;
    overflow: visible;
    padding-top: 4px;
  }

  .checklist-step1-arrow {
    flex: 0 0 44px;
    min-width: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    align-self: center;
    color: #0b5e47;
  }

  .checklist-step1-right {
    flex: 1;
    min-width: 0;
    overflow: visible;
    padding-top: 4px;
  }

  .checklist-panel {
    border: 1px solid #e5e7eb;
    border-radius: 14px;
    background: #ffffff;
    overflow: hidden;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
    height: 100%;
    display: flex;
    flex-direction: column;
  }

  .checklist-panel-badge {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    background: #0b5e47;
    color: #ffffff;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.02em;
    padding: 10px 16px;
    border-radius: 10px;
    margin: 16px 16px 0;
    align-self: flex-start;
  }

  .checklist-panel-badge-icon {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    border: 1.5px solid rgba(255, 255, 255, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .checklist-panel-body {
    padding: 16px 20px 20px;
    flex: 1;
  }

  /* —— Objectifs (design carte référence) —— */
  .checklist-panel--objectives {
    position: relative;
    border: 2px solid #d1d5db;
    border-radius: 12px;
    box-shadow: none;
    background: #ffffff;
    overflow: visible;
    margin-top: 22px;
    padding-top: 0;
  }

  .checklist-panel--objectives .checklist-objectives-badge {
    position: absolute;
    top: 0;
    left: 20px;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0;
    padding: 10px 16px;
    background: #0b5e47;
    border-radius: 10px;
    color: #ffffff;
    transform: translateY(-50%);
    box-shadow: 0 0 0 4px #ffffff;
  }

  .checklist-objectives-badge-icon {
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1.5px solid rgba(255, 255, 255, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
  }

  .checklist-objectives-badge-text {
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.03em;
    line-height: 1.25;
    text-transform: uppercase;
  }

  .checklist-objectives-body {
    padding: 28px 22px 22px;
  }

  .checklist-objectives-intro {
    margin: 12px 0 0;
    padding: 0 0 16px;
    font-size: 13px;
    line-height: 1.65;
    color: #0f172a;
    font-weight: 400;
    border-bottom: 2px solid #d1d5db;
  }

  .checklist-objectives-list {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .checklist-objectives-list li {
    position: relative;
    margin: 0;
    padding: 14px 0 14px 18px;
    font-size: 13px;
    line-height: 1.6;
    border-bottom: 2px solid #d1d5db;
  }

  .checklist-objectives-list li:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .checklist-objectives-list li::before {
    content: "";
    position: absolute;
    left: 0;
    top: 20px;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #0b5e47;
  }

  .checklist-objectives-label {
    font-weight: 700;
    color: #0b5e47;
  }

  .checklist-objectives-text {
    color: #0f172a;
    font-weight: 400;
  }

  /* —— Structure (même habillage que Objectifs) —— */
  .checklist-panel--structure {
    position: relative;
    border: 2px solid #d1d5db;
    border-radius: 12px;
    box-shadow: none;
    background: #ffffff;
    overflow: visible;
    margin-top: 22px;
    padding-top: 0;
  }

  .checklist-panel--structure .checklist-structure-badge {
    position: absolute;
    top: 0;
    left: 20px;
    z-index: 2;
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0;
    padding: 10px 16px;
    background: #0b5e47;
    border-radius: 10px;
    color: #ffffff;
    transform: translateY(-50%);
    box-shadow: 0 0 0 4px #ffffff;
  }

  .checklist-structure-badge-icon {
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1.5px solid rgba(255, 255, 255, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
  }

  .checklist-structure-badge-text {
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.03em;
    line-height: 1.25;
    text-transform: uppercase;
  }

  .checklist-structure-body {
    padding: 28px 16px 16px;
  }

  .checklist-structure-header {
    display: grid;
    grid-template-columns: minmax(160px, 1.1fr) 1fr 1fr;
    gap: 12px;
    margin: 0 16px 10px;
    padding-top: 4px;
    align-items: stretch;
  }

  .checklist-structure-header-spacer {
    min-width: 0;
  }

  /* Les deux chevrons dans la zone des colonnes 2–3, séparés par 2px (comme formalisation) */
  .checklist-structure-phase-chevrons {
    grid-column: 2 / 4;
    display: flex;
    align-items: stretch;
    min-width: 0;
    overflow: hidden;
    background: #ffffff;
  }

  .checklist-structure-phase-vrule {
    flex: 0 0 2px;
    width: 2px;
    min-width: 2px;
    align-self: stretch;
    background: #ffffff;
    z-index: 5;
  }

  .checklist-structure-phase-col {
    flex: 1;
    min-width: 0;
    display: flex;
    overflow: visible;
  }

  /* Chevrons Cadrage / Elaboration — colonnes alignées, hauteur compacte */
  .checklist-structure-phase-col .checklist-structure-phase-seg {
    --formal-header-green: #0b5e47;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    width: 100%;
    flex: 1;
    min-height: 40px;
    padding: 8px 22px 8px 12px;
    font-size: 12px;
    font-weight: 700;
    line-height: 1.25;
    color: #ffffff;
    background: #0b5e47;
    box-sizing: border-box;
    overflow: visible;
  }

  .checklist-structure-phase-col .formal-prior-header-text {
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    width: 100%;
    color: #ffffff;
  }

  .checklist-structure-phase-col--cadrage .formal-prior-header-seg--1 {
    z-index: 2;
    padding-left: 12px;
    padding-right: 24px;
    clip-path: polygon(
      0 0,
      calc(100% - 14px) 0,
      100% 50%,
      calc(100% - 14px) 100%,
      0 100%
    );
  }

  .checklist-structure-phase-col--elaboration .formal-prior-header-seg--3 {
    z-index: 1;
    padding-left: 22px;
    padding-right: 26px;
    clip-path: polygon(
      0 0,
      calc(100% - 18px) 0,
      100% 50%,
      calc(100% - 18px) 100%,
      0 100%,
      14px 50%
    );
  }

  .checklist-principles {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 0 16px 16px;
  }

  .checklist-principle-row {
    display: grid;
    grid-template-columns: minmax(160px, 1.1fr) 1fr 1fr;
    gap: 12px;
    align-items: center;
    padding: 12px 14px;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    background: #fafafa;
  }

  .checklist-principle-title-cell {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }

  .checklist-principle-icon {
    flex-shrink: 0;
    width: 36px;
    height: 36px;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
  }

  .checklist-principle-icon--blue-dark { background: #1e3a5f; }
  .checklist-principle-icon--blue-light { background: #3b82c4; }
  .checklist-principle-icon--grey { background: #6b7280; }
  .checklist-principle-icon--green { background: #0b5e47; }
  .checklist-principle-icon--amber { background: #d97706; }

  .checklist-principle-title {
    margin: 0;
    font-size: 11px;
    font-weight: 800;
    line-height: 1.35;
  }

  .checklist-principle-title--blue-dark { color: #1e3a5f; }
  .checklist-principle-title--blue-light { color: #2563eb; }
  .checklist-principle-title--grey { color: #4b5563; }
  .checklist-principle-title--green { color: #0b5e47; }
  .checklist-principle-title--amber { color: #b45309; }

  .checklist-principle-text {
    margin: 0;
    font-size: 11px;
    line-height: 1.5;
    color: #475569;
  }

  .checklist-footer-banner {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 24px;
    padding: 18px 22px;
    background: #f3f4f6;
    border: 1px solid #e5e7eb;
    border-radius: 14px;
  }

  .checklist-footer-icon {
    flex-shrink: 0;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    background: #0b5e47;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .checklist-footer-text {
    margin: 0;
    font-size: 13px;
    line-height: 1.55;
    color: #334155;
  }

  .checklist-footer-text strong {
    color: #0b5e47;
    font-weight: 700;
  }

  @media (max-width: 1100px) {
    .checklist-step1-main {
      flex-direction: column;
      min-height: 0;
    }

    .checklist-step1-left {
      flex: none;
      max-width: none;
    }

    .checklist-step1-arrow {
      transform: rotate(90deg);
      align-self: center;
    }

    .checklist-structure-header,
    .checklist-principle-row {
      grid-template-columns: 1fr;
    }

    .checklist-structure-header-spacer {
      display: none;
    }

    .checklist-structure-phase-chevrons {
      grid-column: 1;
      flex-direction: column;
    }

    .checklist-structure-phase-vrule {
      display: none;
    }

    .checklist-structure-phase-col .checklist-structure-phase-seg,
    .checklist-structure-phase-col--cadrage .formal-prior-header-seg--1,
    .checklist-structure-phase-col--elaboration .formal-prior-header-seg--3 {
      clip-path: none;
      padding: 10px 14px;
    }
  }
`;
