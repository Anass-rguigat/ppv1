/** Styles étape 1 — note de politique publique (évaluation ex ante). */
export const EVALUATION_STEP1_STYLES = `
  .eval-step1-panel {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    padding: 28px 32px 32px;
    margin-bottom: 24px;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
  }

  .eval-step1-top {
    display: flex;
    align-items: flex-start;
    gap: 20px;
    margin-bottom: 28px;
    padding-bottom: 24px;
    border-bottom: 1px solid #e2e8f0;
  }

  .eval-step1-icon {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    background: #eaf4eb;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: #00402f;
  }

  .eval-step1-title-wrap {
    flex: 1;
    min-width: 0;
  }

  .eval-step1-title {
    margin: 0;
    font-size: 22px;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.35;
  }

  .eval-step1-subhead {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 24px;
    font-size: 15px;
    font-weight: 700;
    color: #0f172a;
  }

  .eval-step1-subhead-icon {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #00402f;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .eval-step1-grid {
    display: grid;
    grid-template-columns: minmax(300px, 380px) 1fr;
    gap: 24px;
    align-items: stretch;
  }

  .eval-model-card {
    background: #f4fcf7;
    border: 1px solid #dcfce7;
    border-radius: 14px;
    padding: 22px 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .eval-model-card h3 {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: #00402f;
    line-height: 1.35;
  }

  .eval-pages-badge {
    display: inline-flex;
    align-self: flex-start;
    background: #00402f;
    color: #ffffff;
    font-size: 11px;
    font-weight: 700;
    padding: 5px 12px;
    border-radius: 20px;
  }

  .eval-policy-note {
    background: #ffffff;
    border: 1px solid #94a3b8;
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    overflow-x: hidden;
    overflow-y: auto;
    max-height: 320px;
  }

  .eval-policy-note-inner {
    padding: 18px 20px 20px;
    font-family: "Times New Roman", Times, Georgia, serif;
    font-size: 9px;
    line-height: 1.35;
    color: #000000;
    text-align: left;
  }

  .eval-policy-note-head {
    margin: 0 0 12px;
    text-align: left;
  }

  .eval-memo-dept,
  .eval-memo-type {
    margin: 0;
    font-weight: 700;
    font-size: 10px;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    color: #000000;
    line-height: 1.3;
  }

  .eval-memo-meta {
    margin: 0 0 4px;
    font-size: 9px;
    line-height: 1.35;
    color: #000000;
  }

  .eval-memo-meta strong {
    font-weight: 700;
  }

  .eval-memo-meta-subject {
    margin-bottom: 14px;
  }

  .eval-policy-section {
    margin-bottom: 12px;
  }

  .eval-policy-section:last-child {
    margin-bottom: 0;
  }

  .eval-policy-section-title {
    margin: 0 0 6px;
    font-size: 9px;
    line-height: 1.35;
    color: #000000;
  }

  .eval-policy-section-title strong {
    font-weight: 700;
  }

  .eval-policy-subhead {
    margin: 0 0 4px;
    font-weight: 400;
    font-size: 9px;
    line-height: 1.35;
    color: #000000;
  }

  .eval-policy-body {
    margin: 0;
    text-align: left;
    color: #000000;
    font-size: 9px;
    line-height: 1.35;
  }

  .eval-model-footer h4 {
    margin: 0 0 8px 0;
    font-size: 14px;
    font-weight: 700;
    color: #00402f;
  }

  .eval-model-footer p {
    margin: 0;
    font-size: 12px;
    color: #475569;
    line-height: 1.55;
  }

  .eval-desc-panel {
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    overflow: hidden;
    background: #ffffff;
  }

  .eval-desc-header {
    background: #00402f;
    color: #ffffff;
    text-align: center;
    padding: 12px 16px;
    font-size: 14px;
    font-weight: 700;
  }

  .eval-desc-row {
    display: grid;
    grid-template-columns: 44px 140px 1fr;
    gap: 16px;
    align-items: start;
    padding: 18px 20px;
    border-bottom: 1px solid #e2e8f0;
  }

  .eval-desc-row:last-child {
    border-bottom: none;
  }

  .eval-desc-row-icon {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #eaf4eb;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #00402f;
    flex-shrink: 0;
  }

  .eval-desc-row-label {
    font-size: 13px;
    font-weight: 700;
    color: #00402f;
    padding-top: 10px;
    line-height: 1.3;
  }

  .eval-desc-row-text {
    font-size: 13px;
    color: #334155;
    line-height: 1.55;
    padding-top: 8px;
    margin: 0;
  }

  @media (max-width: 1024px) {
    .eval-step1-panel {
      padding: 8px 16px 24px;
    }

    .eval-step1-top {
      gap: 14px;
    }

    .eval-step1-icon {
      width: 56px;
      height: 56px;
    }

    .eval-step1-title {
      font-size: 1.2rem;
      line-height: 1.35;
    }
  }

  @media (max-width: 960px) {
    .eval-step1-grid {
      grid-template-columns: 1fr;
    }
    .eval-desc-row {
      grid-template-columns: 40px 1fr;
    }
    .eval-desc-row-label {
      grid-column: 2;
      padding-top: 0;
    }
    .eval-desc-row-text {
      grid-column: 1 / -1;
      padding-top: 0;
    }
  }
`;
