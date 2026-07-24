/** Styles étape 2 — grille de notation et actions DM (sans cartes). */
export const CHECKLIST_STEP2_STYLES = `
  .checklist-step1-left.checklist-step2-left {
    flex: 1 1 68%;
    min-width: 0;
    max-width: none;
  }

  .checklist-step1-right.checklist-step2-right {
    flex: 0 1 28%;
    min-width: 220px;
    max-width: 340px;
  }

  .checklist-step2-main {
    align-items: flex-start;
    min-height: 480px;
  }

  .checklist-step2-section {
    margin-top: 0;
    padding: 0 4px;
    background: transparent;
    border: none;
    box-shadow: none;
  }

  .checklist-step2-panel-title {
    margin: 0;
    padding: 0 8px;
    font-size: 13px;
    font-weight: 800;
    color: #0f172a;
    text-align: center;
    line-height: 1.35;
  }

  .checklist-step2-panel-rule {
    height: 1px;
    margin: 10px 0 14px;
    background: #d1d5db;
  }

  .checklist-scoring-body {
    padding: 0;
    width: 100%;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
  }

  .checklist-scoring-table {
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 0;
    border: none;
    background: transparent;
  }

  .checklist-scoring-header-row,
  .checklist-scoring-row {
    display: grid;
    grid-template-columns: minmax(140px, 1.15fr) repeat(3, minmax(140px, 1fr));
    width: 100%;
  }

  .checklist-scoring-header-row {
    border-bottom: 1px solid #e5e7eb;
  }

  .checklist-scoring-row {
    border-bottom: 1px solid #e5e7eb;
  }

  .checklist-scoring-row:last-child {
    border-bottom: none;
  }

  .checklist-scoring-cell {
    padding: 10px 10px;
    font-size: 10px;
    line-height: 1.45;
    border-right: 1px solid #e5e7eb;
    display: flex;
    align-items: center;
    background: transparent;
  }

  .checklist-scoring-cell:last-child {
    border-right: none;
  }

  .checklist-scoring-cell--corner {
    font-weight: 800;
    color: #334155;
    font-size: 10px;
  }

  .checklist-scoring-cell--head {
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    text-align: center;
    padding: 10px 8px;
  }

  .checklist-scoring-head-num {
    width: 28px;
    height: 28px;
    border-radius: 6px;
    background: #0b5e47;
    color: #ffffff;
    font-size: 14px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .checklist-scoring-head-label {
    font-size: 11px;
    font-weight: 800;
    color: #334155;
    line-height: 1.25;
  }

  .checklist-scoring-cell--principle {
    gap: 8px;
    font-weight: 800;
    font-size: 10px;
    align-items: flex-start;
  }

  .checklist-scoring-principle-icon {
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
  }

  .checklist-scoring-principle-icon--blue-dark { background: #1e3a5f; }
  .checklist-scoring-principle-icon--blue-light { background: #3b82c4; }
  .checklist-scoring-principle-icon--grey { background: #6b7280; }
  .checklist-scoring-principle-icon--green { background: #0b5e47; }
  .checklist-scoring-principle-icon--amber { background: #d97706; }

  .checklist-scoring-principle-title--blue-dark { color: #1e3a5f; }
  .checklist-scoring-principle-title--blue-light { color: #2563eb; }
  .checklist-scoring-principle-title--grey { color: #4b5563; }
  .checklist-scoring-principle-title--green { color: #0b5e47; }
  .checklist-scoring-principle-title--amber { color: #b45309; }

  .checklist-scoring-cell--score {
    color: #475569;
    font-weight: 400;
    align-items: flex-start;
    word-wrap: break-word;
    overflow-wrap: break-word;
  }

  .checklist-step2-section--actions {
    width: 100%;
  }

  .checklist-actions-body {
    padding: 0 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    width: 100%;
  }

  .checklist-action-row {
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: center;
    width: 100%;
    max-width: 300px;
    padding-bottom: 18px;
    border-bottom: 1px solid #e5e7eb;
    background: transparent;
  }

  .checklist-action-row:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }

  .checklist-action-criteria {
    display: flex;
    gap: 10px;
    width: 100%;
    padding: 0;
    border: none;
    background: transparent;
    justify-content: center;
  }

  .checklist-action-criteria-content {
    flex: 1;
    min-width: 0;
    max-width: 240px;
  }

  .checklist-action-arrow {
    flex-shrink: 0;
    color: #0b5e47;
    align-self: center;
  }

  .checklist-action-status-icon {
    flex-shrink: 0;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
  }

  .checklist-action-status-icon--green { background: #16a34a; }
  .checklist-action-status-icon--amber { background: #d97706; }
  .checklist-action-status-icon--red { background: #dc2626; }

  .checklist-action-title {
    margin: 0 0 6px;
    font-size: 12px;
    font-weight: 800;
  }

  .checklist-action-title--green { color: #15803d; }
  .checklist-action-title--amber { color: #b45309; }
  .checklist-action-title--red { color: #b91c1c; }

  .checklist-action-criteria-list {
    margin: 0;
    padding: 0 0 0 14px;
    font-size: 10px;
    line-height: 1.45;
    color: #475569;
  }

  .checklist-action-criteria-list li {
    margin-bottom: 2px;
  }

  .checklist-action-text {
    margin: 0;
    padding: 0 4px;
    width: 100%;
    max-width: 280px;
    font-size: 10px;
    line-height: 1.5;
    color: #475569;
    text-align: center;
    border: none;
    background: transparent;
    display: block;
  }

  .checklist-footer-banner--step2 {
    margin-top: 24px;
    background: #ecfdf5;
    border-color: #a7f3d0;
  }

  @media (max-width: 1100px) {
    .checklist-step1-left.checklist-step2-left,
    .checklist-step1-right.checklist-step2-right {
      flex: none;
      max-width: none;
      width: 100%;
      min-width: 0;
    }

    .checklist-step2-main {
      flex-direction: column;
      min-height: 0;
    }

    .checklist-step1-arrow {
      transform: rotate(90deg);
      align-self: center;
    }

    .checklist-scoring-body {
      overflow-x: auto;
    }

    .checklist-scoring-table {
      min-width: 720px;
    }

    .checklist-scoring-header-row,
    .checklist-scoring-row {
      grid-template-columns: minmax(160px, 1.1fr) repeat(3, minmax(150px, 1fr));
    }

    .checklist-scoring-cell {
      font-size: 11px;
    }

    .checklist-action-row {
      max-width: none;
    }
  }

  @media (max-width: 768px) {
    .checklist-step2-panel-title {
      font-size: 14px;
      line-height: 1.45;
      padding: 0 4px;
    }

    .checklist-scoring-body {
      overflow-x: visible;
    }

    .checklist-scoring-table {
      min-width: 0;
      gap: 12px;
    }

    .checklist-scoring-header-row {
      display: none;
    }

    .checklist-scoring-row {
      display: flex;
      flex-direction: column;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      overflow: hidden;
      margin-bottom: 12px;
      background: #ffffff;
    }

    .checklist-scoring-row:last-child {
      margin-bottom: 0;
      border-bottom: 1px solid #e5e7eb;
    }

    .checklist-scoring-cell {
      border-right: none;
      width: 100%;
      box-sizing: border-box;
    }

    .checklist-scoring-cell--principle {
      background: #f8fafc;
      border-bottom: 1px solid #e5e7eb;
      padding: 14px 12px;
      font-size: 12px;
    }

    .checklist-scoring-cell--score {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
      padding: 12px;
      font-size: 12px;
      line-height: 1.5;
      border-bottom: 1px solid #f1f5f9;
    }

    .checklist-scoring-cell--score:last-child {
      border-bottom: none;
    }

    .checklist-scoring-cell--score::before {
      display: block;
      margin-bottom: 4px;
      font-weight: 800;
      color: #0b5e47;
      font-size: 12px;
      line-height: 1.3;
    }

    .checklist-scoring-cell--score:nth-child(2)::before {
      content: "1 · Insuffisant";
    }

    .checklist-scoring-cell--score:nth-child(3)::before {
      content: "2 · Moyen";
    }

    .checklist-scoring-cell--score:nth-child(4)::before {
      content: "3 · Satisfaisant";
    }

    .checklist-action-criteria {
      flex-wrap: wrap;
      justify-content: flex-start;
    }

    .checklist-action-text {
      max-width: none;
      text-align: left;
    }

    .checklist-footer-banner,
    .checklist-footer-banner--step2 {
      flex-direction: column;
      align-items: flex-start;
      gap: 12px;
    }
  }
`;
