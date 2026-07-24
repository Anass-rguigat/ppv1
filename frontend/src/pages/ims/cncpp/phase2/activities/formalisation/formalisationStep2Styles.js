/** Styles étape 2 — rappel méthodologique (formalisation). */
export const FORMALISATION_STEP2_STYLES = `
  .formal-method-table-wrap {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .formal-method-table {
    border: 1px solid #d1d5db;
    border-radius: 14px;
    overflow: hidden;
    background: #f3f4f6;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  }

  .formal-method-thead-pill {
    background: #0b5e47;
    border-radius: 0;
    margin: 0;
  }

  .formal-method-thead {
    display: grid;
    grid-template-columns: minmax(200px, 1.1fr) minmax(180px, 1.4fr) minmax(160px, 1fr) minmax(160px, 1fr);
    color: #ffffff;
  }

  .formal-method-th {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 16px 20px;
    min-height: 58px;
  }

  .formal-method-th:first-child {
    padding-left: 26px;
  }

  .formal-method-th:last-child {
    padding-right: 26px;
  }

  .formal-method-th:not(:first-child)::before {
    content: "";
    position: absolute;
    left: 0;
    top: 22%;
    bottom: 22%;
    border-left: 2px dotted rgba(255, 255, 255, 0.8);
  }

  .formal-method-th-label {
    font-size: 13px;
    font-weight: 700;
    line-height: 1.3;
    white-space: nowrap;
  }

  .formal-method-th-icon {
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 1.5px solid rgba(255, 255, 255, 0.95);
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
  }

  .formal-method-table-body {
    border: none;
    border-radius: 0;
    overflow: hidden;
    background: transparent;
    box-shadow: none;
    margin: 0;
    padding: 0;
  }

  .formal-method-thead-pill + .formal-method-table-body {
    margin-top: 0;
  }

  .formal-method-row {
    display: grid;
    grid-template-columns: minmax(200px, 1.1fr) minmax(180px, 1.4fr) minmax(160px, 1fr) minmax(160px, 1fr);
    background: #f3f4f6;
    border-top: 1px solid #e5e7eb;
    align-items: center;
  }

  .formal-method-row:first-of-type {
    border-top: none;
  }

  .formal-method-type-cell {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px;
    min-height: 100%;
  }

  .formal-method-row-num {
    flex-shrink: 0;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #0b5e47;
    color: #ffffff;
    font-size: 13px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .formal-method-row-icon {
    flex-shrink: 0;
    width: 48px;
    height: 48px;
    border-radius: 10px;
    background: linear-gradient(160deg, #0f6b52 0%, #0b5e47 45%, #094a3c 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.15);
  }

  .formal-method-row-title {
    margin: 0;
    font-size: 13px;
    font-weight: 800;
    color: #0b5e47;
    line-height: 1.35;
  }

  .formal-method-text-cell {
    padding: 16px 18px;
    font-size: 12px;
    color: #334155;
    line-height: 1.55;
    border-left: 1px solid #e5e7eb;
    min-height: 100%;
    display: flex;
    align-items: center;
  }

  .formal-method-text-cell p {
    margin: 0;
  }

  .formal-method-description-note {
    color: #0b5e47;
    font-weight: 600;
  }

  .formal-method-bullets {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .formal-method-bullets li {
    position: relative;
    padding-left: 12px;
    margin-bottom: 8px;
  }

  .formal-method-bullets li:last-child {
    margin-bottom: 0;
  }

  .formal-method-bullets li::before {
    content: "";
    position: absolute;
    left: 0;
    top: 7px;
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background: #0b5e47;
  }

  .formal-method-logic {
    display: flex;
    align-items: center;
    gap: 20px;
    padding: 18px 20px;
    background: #f3f4f6;
    border: 1px solid #e5e7eb;
    border-radius: 14px;
    flex-wrap: wrap;
  }

  .formal-method-logic-title {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-shrink: 0;
  }

  .formal-method-logic-icon {
    width: 44px;
    height: 44px;
    border-radius: 10px;
    background: #ffffff;
    border: 1px solid #d1d5db;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #0b5e47;
  }

  .formal-method-logic-title span {
    font-size: 14px;
    font-weight: 800;
    color: #0b5e47;
    line-height: 1.3;
  }

  .formal-method-logic-flow {
    display: flex;
    align-items: center;
    gap: 0;
    flex: 1;
    min-width: 0;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .formal-method-logic-connector {
    width: 28px;
    height: 0;
    border-top: 2px dotted #64748b;
    flex-shrink: 0;
  }

  .formal-method-logic-pill {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 10px 16px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    color: #ffffff;
    white-space: nowrap;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
  }

  .formal-method-logic-pill--dark {
    background: #0b5e47;
  }

  .formal-method-logic-pill--medium {
    background: #1a7a5c;
  }

  .formal-method-logic-pill--teal {
    background: #2d9b7a;
  }

  @media (max-width: 1100px) {
    .formal-method-thead,
    .formal-method-row {
      grid-template-columns: 1fr;
    }

    .formal-method-th {
      justify-content: flex-start;
      padding: 14px 18px;
    }

    .formal-method-th:not(:first-child)::before {
      top: 0;
      bottom: auto;
      left: 18px;
      right: 18px;
      border-left: none;
      border-top: 2px dotted rgba(255, 255, 255, 0.8);
    }

    .formal-method-th-label {
      white-space: normal;
    }

    .formal-method-text-cell {
      border-left: none;
      border-top: 1px solid #e5e7eb;
    }

    .formal-method-logic {
      flex-direction: column;
      align-items: flex-start;
    }

    .formal-method-logic-flow {
      justify-content: flex-start;
      width: 100%;
    }

    .formal-method-logic-connector {
      display: none;
    }

    .formal-method-logic-pill {
      white-space: normal;
    }
  }
`;
