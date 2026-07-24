/** Design « guide » dédié à la formalisation — distinct du CadrageGuideShell (phase 1). */
export const FORMALISATION_STEP4_STYLES = `
  .fmt4-guide {
    display: grid;
    grid-template-columns: 220px minmax(0, 1fr);
    gap: 28px;
    align-items: start;
    width: 100%;
  }

  .fmt4-rail {
    position: sticky;
    top: calc(var(--gov-header-h, 68px) + 24px);
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 18px 14px;
    background: linear-gradient(165deg, #f8fafc 0%, #eef2ff 100%);
    border: 1px solid #c7d2fe;
    border-radius: 14px;
    box-shadow: 0 4px 14px rgba(67, 56, 202, 0.08);
  }

  .fmt4-rail-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #4338ca;
    background: #ffffff;
    border: 1px solid #c7d2fe;
    padding: 5px 10px;
    border-radius: 999px;
    width: fit-content;
  }

  .fmt4-rail-title {
    margin: 4px 0 0;
    font-size: 13px;
    font-weight: 700;
    color: #1e293b;
    line-height: 1.35;
  }

  .fmt4-rail-steps {
    list-style: none;
    margin: 8px 0 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .fmt4-rail-step {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    width: 100%;
    text-align: left;
    padding: 10px 10px;
    border-radius: 10px;
    border: 1px solid transparent;
    background: transparent;
    cursor: pointer;
    font-family: inherit;
    transition: background 0.15s, border-color 0.15s;
  }

  .fmt4-rail-step:hover {
    background: rgba(255, 255, 255, 0.7);
    border-color: #c7d2fe;
  }

  .fmt4-rail-step--active {
    background: #ffffff;
    border-color: #818cf8;
    box-shadow: 0 2px 8px rgba(67, 56, 202, 0.12);
  }

  .fmt4-rail-step-num {
    flex-shrink: 0;
    width: 26px;
    height: 26px;
    border-radius: 8px;
    background: #e0e7ff;
    color: #4338ca;
    font-size: 12px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .fmt4-rail-step--active .fmt4-rail-step-num {
    background: #4338ca;
    color: #ffffff;
  }

  .fmt4-rail-step-label {
    font-size: 12px;
    font-weight: 600;
    color: #334155;
    line-height: 1.35;
  }

  .fmt4-rail-step--active .fmt4-rail-step-label {
    color: #312e81;
  }

  .fmt4-main {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 32px;
  }

  .fmt4-part {
    scroll-margin-top: 100px;
  }

  .fmt4-part-head {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 0 0 16px;
    padding-bottom: 12px;
    border-bottom: 2px solid #e0e7ff;
  }

  .fmt4-part-num {
    width: 32px;
    height: 32px;
    border-radius: 10px;
    background: #4338ca;
    color: #ffffff;
    font-size: 14px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .fmt4-part-title {
    margin: 0;
    font-size: 17px;
    font-weight: 700;
    color: #312e81;
  }

  .fmt4-callout {
    display: flex;
    gap: 12px;
    padding: 14px 16px;
    margin-bottom: 18px;
    background: #f5f3ff;
    border: 1px solid #ddd6fe;
    border-left: 4px solid #7c3aed;
    border-radius: 10px;
    font-size: 13px;
    color: #4c1d95;
    line-height: 1.5;
  }

  .fmt4-callout strong {
    color: #5b21b6;
  }

  .fmt4-questions-wrap {
    border: 1px solid #cbd5e1;
    border-radius: 12px;
    overflow: hidden;
    background: #ffffff;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.05);
  }

  .fmt4-questions-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }

  .fmt4-questions-table thead th {
    background: linear-gradient(180deg, #312e81 0%, #4338ca 100%);
    color: #ffffff;
    font-weight: 600;
    text-align: left;
    padding: 14px 16px;
    vertical-align: middle;
    line-height: 1.4;
    border-right: 1px solid rgba(255, 255, 255, 0.15);
  }

  .fmt4-questions-table thead th:last-child {
    border-right: none;
  }

  .fmt4-questions-table thead th.fmt4-th-question {
    width: 46%;
  }

  .fmt4-questions-table thead th.fmt4-th-ouinon {
    width: 120px;
    text-align: center;
  }

  .fmt4-questions-table thead th.fmt4-th-comments {
    width: 38%;
  }

  .fmt4-questions-table tbody tr {
    border-bottom: 1px solid #e2e8f0;
  }

  .fmt4-questions-table tbody tr:last-child {
    border-bottom: none;
  }

  .fmt4-questions-table tbody tr:nth-child(even) {
    background: #f8fafc;
  }

  .fmt4-questions-table tbody tr:hover {
    background: #f5f3ff;
  }

  .fmt4-questions-table td {
    padding: 14px 16px;
    vertical-align: top;
    border-right: 1px solid #e2e8f0;
  }

  .fmt4-questions-table td:last-child {
    border-right: none;
  }

  .fmt4-q-label {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    color: #0f172a;
    line-height: 1.5;
    font-weight: 500;
  }

  .fmt4-q-num {
    flex-shrink: 0;
    font-size: 11px;
    font-weight: 800;
    color: #6366f1;
    background: #eef2ff;
    padding: 3px 8px;
    border-radius: 6px;
    margin-top: 2px;
  }

  .fmt4-ouinon-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: stretch;
  }

  .fmt4-ouinon-option {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 8px 10px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background: #ffffff;
    cursor: pointer;
    font-size: 13px;
    font-weight: 600;
    color: #475569;
    transition: border-color 0.15s, background 0.15s, color 0.15s;
  }

  .fmt4-ouinon-option input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  .fmt4-ouinon-option:has(input:checked) {
    border-color: #6366f1;
    background: #eef2ff;
    color: #4338ca;
  }

  .fmt4-ouinon-option.fmt4-oui:has(input:checked) {
    border-color: #15803d;
    background: #ecfdf5;
    color: #166534;
  }

  .fmt4-ouinon-option.fmt4-non:has(input:checked) {
    border-color: #dc2626;
    background: #fef2f2;
    color: #991b1b;
  }

  .fmt4-comment-input {
    width: 100%;
    min-height: 72px;
    box-sizing: border-box;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 10px 12px;
    font-size: 13px;
    font-family: inherit;
    color: #0f172a;
    resize: vertical;
    line-height: 1.5;
  }

  .fmt4-comment-input:focus {
    outline: none;
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
  }

  .fmt4-comment-input::placeholder {
    color: #94a3b8;
  }

  @media (max-width: 900px) {
    .fmt4-guide {
      grid-template-columns: 1fr;
    }
    .fmt4-rail {
      position: static;
      flex-direction: row;
      flex-wrap: wrap;
      align-items: center;
    }
    .fmt4-rail-steps {
      flex-direction: row;
      flex: 1;
    }
    .fmt4-questions-table thead {
      display: none;
    }
    .fmt4-questions-table tbody tr {
      display: block;
      padding: 12px 0;
    }
    .fmt4-questions-table td {
      display: block;
      border-right: none;
      border-bottom: 1px solid #e2e8f0;
    }
    .fmt4-questions-table td:last-child {
      border-bottom: none;
    }
    .fmt4-questions-table td::before {
      content: attr(data-label);
      display: block;
      font-size: 11px;
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      margin-bottom: 8px;
    }
  }
`;
