/** Styles partagés — alignés sur les fiches Phase 1 (ex. interdépendances). */
export const IMS_CADRAGE_DETAIL_STYLES = `
  .ind-detail {
    padding: 0 0 40px 0;
    margin-top: -8px;
    font-family: 'Inter', system-ui, sans-serif;
    color: #0f172a;
  }
  .ind-back {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #475569;
    font-size: 13px;
    font-weight: 600;
    padding: 4px 8px;
    border-radius: 8px;
    text-decoration: none;
    margin: 0 0 14px -8px;
  }
  .ind-back:hover { background: #f1f5f9; color: #0f172a; }

  .ind-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 24px;
    margin-bottom: 22px;
  }
  @media (max-width: 900px) {
    .ind-header { flex-direction: column; align-items: stretch; gap: 16px; }
    .ind-header-actions { width: 100%; justify-content: flex-start; }
    .ind-title { font-size: 20px; }
    .ind-meta-bar { grid-template-columns: 1fr; }
    .ind-footer { flex-direction: column; align-items: stretch; }
    .ind-form-actions { flex-direction: column-reverse; align-items: stretch; }
    .ind-form-actions .ind-btn { width: 100%; justify-content: center; }
  }
  @media (max-width: 640px) {
    .ind-icon-box { width: 48px; height: 48px; border-radius: 14px; }
    .ind-card { padding: 16px 18px; }
    .ind-details-grid { grid-template-columns: 1fr; }
  }
  .ind-header-left { display: flex; gap: 18px; align-items: flex-start; }
  .ind-icon-box {
    width: 56px; height: 56px;
    border-radius: 16px;
    background: #dbeafe;
    color: #1d4ed8;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .ind-ref {
    font-size: 12px;
    color: #64748b;
    font-family: ui-monospace, Menlo, monospace;
    margin-bottom: 4px;
  }
  .ind-title {
    margin: 0 0 8px 0;
    font-size: 22px;
    font-weight: 800;
    color: #064e3b;
    line-height: 1.2;
  }
  .ind-kicker {
    margin: 0 0 8px 0;
    font-size: 13px;
    font-weight: 600;
    color: #64748b;
  }
  .ind-status-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }

  .ind-header-actions {
    display: flex; gap: 10px; flex-shrink: 0; align-items: center; flex-wrap: wrap;
    justify-content: flex-end;
  }

  .ind-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 20px 22px;
    margin-bottom: 16px;
  }

  .ind-meta-bar {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
  }
  .ind-meta-row { display: flex; gap: 12px; align-items: flex-start; color: #475569; }
  .ind-meta-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #64748b;
    display: block;
    margin-bottom: 2px;
  }
  .ind-meta-value { color: #0f172a; font-size: 14px; font-weight: 600; }

  .ind-section-head { margin-bottom: 16px; }
  .ind-section-title {
    margin: 0 0 4px 0;
    font-size: 13px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #475569;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .ind-section-desc {
    margin: 0;
    font-size: 13px;
    color: #64748b;
    line-height: 1.5;
  }

  .ind-details-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 18px 24px;
  }
  @media (max-width: 640px) {
    .ind-details-grid { grid-template-columns: 1fr; }
  }
  .ind-detail-item label {
    display: block;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #64748b;
    margin-bottom: 6px;
  }
  .ind-detail-value {
    font-size: 14px;
    font-weight: 600;
    color: #0f172a;
    line-height: 1.45;
  }

  .ind-form-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px 20px;
  }
  @media (max-width: 720px) {
    .ind-form-grid { grid-template-columns: 1fr; }
  }
  .ind-field-full { grid-column: 1 / -1; }
  .ind-field label {
    display: block;
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #64748b;
    margin-bottom: 6px;
  }
  .ind-field input,
  .ind-field select,
  .ind-field textarea {
    width: 100%;
    box-sizing: border-box;
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    font-size: 14px;
    color: #0f172a;
    outline: none;
    transition: border-color 0.15s, background 0.15s;
  }
  .ind-field input:focus,
  .ind-field select:focus,
  .ind-field textarea:focus {
    border-color: #16a34a;
    background: #fff;
  }
  .ind-field input:disabled,
  .ind-field select:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
  .ind-field-help {
    margin: 6px 0 0;
    font-size: 12px;
    color: #64748b;
    line-height: 1.45;
  }

  .ind-form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    flex-wrap: wrap;
    margin-top: 20px;
    padding-top: 18px;
    border-top: 1px solid #f1f5f9;
  }

  .ind-footer {
    margin-top: 22px;
    padding: 16px 18px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .ind-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid transparent;
    transition: all 0.15s;
    text-decoration: none;
  }
  .ind-btn-ghost { background: #fff; border-color: #e2e8f0; color: #475569; }
  .ind-btn-ghost:hover { background: #f8fafc; color: #0f172a; }
  .ind-btn-ok { background: #00402f; border-color: #00402f; color: #fff; }
  .ind-btn-ok:hover { background: #064e3b; }
  .ind-btn-no { background: #fff; border-color: #fecaca; color: #b91c1c; }
  .ind-btn-no:hover { background: #fef2f2; }

  .ind-alert {
    padding: 12px 16px;
    border-radius: 12px;
    font-size: 13px;
    margin-bottom: 16px;
  }
  .ind-alert-error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #991b1b;
  }

  .p1l-badge {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 4px 10px; border-radius: 999px;
    font-size: 11.5px; font-weight: 700;
    line-height: 1; white-space: nowrap;
  }
  .p1l-badge::before {
    content: ""; width: 6px; height: 6px; border-radius: 50%;
    background: currentColor; opacity: 0.9;
  }
`;
