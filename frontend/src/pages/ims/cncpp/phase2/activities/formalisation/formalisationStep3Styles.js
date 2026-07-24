/** Styles étape 3 — critères efficacité / efficience / cohérence (formalisation). */
export const FORMALISATION_STEP3_STYLES = `
  .formal-step3-layout {
    display: flex;
    align-items: stretch;
    gap: 20px;
    min-height: 420px;
  }

  .formal-step3-left {
    flex: 1.15;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .formal-step3-arrow {
    flex: 0 0 44px;
    min-width: 44px;
    display: flex;
    align-items: center;
    justify-content: center;
    align-self: center;
    color: #0b5e47;
  }

  .formal-step3-process-wrap {
    flex: 1;
    min-width: 280px;
    max-width: 420px;
    display: flex;
    flex-direction: column;
  }

  .formal-criteria-table {
    width: 100%;
    border: 1px solid #d1d5db;
    border-radius: 14px;
    overflow: hidden;
    background: #ffffff;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
    --formal-criteria-cols: minmax(120px, 22%) 1fr 1fr 1fr;
  }

  .formal-criteria-thead {
    display: grid;
    grid-template-columns: var(--formal-criteria-cols);
    border-bottom: 1px solid #e5e7eb;
  }

  .formal-criteria-th {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.02em;
    text-align: center;
    padding: 12px 10px;
    border-right: 1px solid #e5e7eb;
  }

  .formal-criteria-th:last-child {
    border-right: none;
  }

  .formal-criteria-tbody {
    display: grid;
    grid-template-columns: var(--formal-criteria-cols);
    grid-template-rows: repeat(3, minmax(72px, 1fr));
    min-height: 220px;
  }

  .formal-criteria-options-col {
    grid-column: 1;
    grid-row: 1 / -1;
    display: flex;
    flex-direction: column;
    border-right: 1px solid #e5e7eb;
    background: #f9fafb;
  }

  .formal-criteria-option {
    flex: 1;
    display: flex;
    align-items: center;
    padding: 14px 16px;
    font-size: 12px;
    font-weight: 700;
    color: #0f172a;
    min-height: 0;
  }

  .formal-criteria-option--divided {
    border-bottom: 1px solid #e5e7eb;
  }

  .formal-criteria-content {
    grid-row: 1 / -1;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    color: #334155;
    background: #f9fafb;
    font-size: 12px;
    line-height: 1.55;
    padding: 14px 16px;
    border-right: 1px solid #e5e7eb;
  }

  .formal-criteria-content--efficacite {
    grid-column: 2;
  }

  .formal-criteria-content--efficience {
    grid-column: 3;
  }

  .formal-criteria-content--coherence {
    grid-column: 4;
    border-right: none;
  }

  .formal-criteria-th--params {
    background: #ffffff;
    color: #0f172a;
    text-align: left;
  }

  .formal-criteria-th--efficacite {
    background: #0b5e47;
    color: #ffffff;
  }

  .formal-criteria-th--efficience {
    background: #16697a;
    color: #ffffff;
  }

  .formal-criteria-th--coherence {
    background: #b91c1c;
    color: #ffffff;
  }

  .formal-step3-info {
    display: flex;
    gap: 14px;
    align-items: flex-start;
    padding: 16px 18px;
    background: #fef9e7;
    border: 1px solid #f0d78c;
    border-radius: 12px;
    color: #334155;
  }

  .formal-step3-info-icon {
    flex-shrink: 0;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: #0b5e47;
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    font-weight: 800;
    font-style: italic;
    font-family: Georgia, serif;
  }

  .formal-step3-info-list {
    margin: 0;
    padding: 0 0 0 16px;
    font-size: 12px;
    line-height: 1.55;
  }

  .formal-step3-info-list li {
    margin-bottom: 10px;
  }

  .formal-step3-info-list li:last-child {
    margin-bottom: 0;
  }

  .formal-process-panel {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: #f3f4f6;
    border: 1px solid #e5e7eb;
    border-radius: 14px;
    overflow: hidden;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  }

  .formal-process-panel-header {
    background: #0b5e47;
    color: #ffffff;
    text-align: center;
    padding: 12px 20px;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.03em;
    border-radius: 999px;
    margin: 14px 16px 0;
  }

  .formal-process-steps {
    list-style: none;
    margin: 0;
    padding: 12px 16px 16px;
    display: flex;
    flex-direction: column;
    gap: 0;
    flex: 1;
  }

  .formal-process-step {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    padding: 14px 4px;
    border-bottom: 1px dotted #cbd5e1;
  }

  .formal-process-step:last-child {
    border-bottom: none;
  }

  .formal-process-step-num {
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: #0b5e47;
    color: #ffffff;
    font-size: 14px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .formal-process-step-body {
    flex: 1;
    min-width: 0;
    font-size: 12px;
    line-height: 1.55;
    color: #334155;
  }

  .formal-process-step-label {
    display: block;
    font-size: 12px;
    font-weight: 800;
    color: #0b5e47;
    margin-bottom: 6px;
  }

  .formal-highlight--efficacite {
    font-weight: 700;
    color: #0b5e47;
  }

  .formal-highlight--efficience {
    font-weight: 700;
    color: #16697a;
  }

  .formal-highlight--coherence {
    font-weight: 700;
    color: #b91c1c;
  }

  @media (max-width: 1000px) {
    .formal-step3-layout {
      flex-direction: column;
      min-height: 0;
    }

    .formal-step3-arrow {
      flex: none;
      min-width: 0;
      transform: rotate(90deg);
      padding: 8px 0;
    }

    .formal-step3-process-wrap {
      max-width: none;
    }

    .formal-criteria-thead,
    .formal-criteria-tbody {
      grid-template-columns: 1fr;
    }

    .formal-criteria-options-col,
    .formal-criteria-content {
      grid-column: 1;
      grid-row: auto;
      border-right: none;
    }

    .formal-criteria-content {
      border-top: 1px solid #e5e7eb;
    }
  }
`;
