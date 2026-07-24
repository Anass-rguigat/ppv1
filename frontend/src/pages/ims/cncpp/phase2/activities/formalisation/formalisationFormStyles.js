/** Styles formulaire formalisation — palette identique à l'évaluation (#00402f). */
export const FORMALISATION_FORM_STYLES = `
  .frm-form-page {
    margin: calc(-1 * clamp(20px, 3vw, 32px)) calc(-1 * clamp(18px, 3vw, 36px)) calc(-1 * clamp(28px, 4vw, 48px));
    padding: 32px 40px 120px;
    background: #ffffff;
    min-height: calc(100vh - 64px);
    font-family: 'Inter', system-ui, sans-serif;
    color: #1e293b;
  }
  .frm-form-inner { max-width: 720px; margin: 0 auto; width: 100%; }
  .frm-form-inner--wide { max-width: 1320px; }
  .frm-questionnaire-section { margin-top: 8px; }
  .frm-questionnaire-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  .frm-form-header {
    display: flex; align-items: flex-start; gap: 20px; margin-bottom: 28px;
  }
  .frm-form-icon {
    width: 72px; height: 72px; background: #eaf4eb; border-radius: 50%;
    display: flex; align-items: center; justify-content: center; color: #00402f;
    flex-shrink: 0;
  }
  .frm-form-title { font-size: 22px; font-weight: 700; color: #00402f; margin: 0 0 8px; line-height: 1.35; }
  .frm-form-subtitle { font-size: 14px; color: #475569; line-height: 1.5; margin: 0; }
  .frm-step-indicator {
    font-size: 12px; font-weight: 700; color: #15803d;
    text-transform: uppercase; letter-spacing: 0.04em;
    margin-bottom: 20px;
  }
  .frm-progress-wrap {
    position: fixed; top: var(--gov-header-h, 68px);
    left: var(--gov-sidebar-w, 280px); right: 0; height: 4px;
    background: #f1f5f9; z-index: 1001;
  }
  :global(.gov-collapsed) .frm-progress-wrap { left: var(--gov-sidebar-collapsed-w, 72px); }
  .frm-progress-bar { height: 100%; background: #16a34a; transition: width 0.4s ease; }
  .frm-part-label {
    margin: 0 0 16px; font-size: 15px; font-weight: 700; color: #00402f;
    padding-bottom: 10px; border-bottom: 2px solid #eaf4eb;
  }
  .frm-politique-mount-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
  .frm-question-card {
    background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;
    padding: 28px 24px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }
  .frm-question-text {
    font-size: 16px; font-weight: 600; color: #0f172a; line-height: 1.55;
    margin: 0 0 24px;
  }
  .frm-ouinon-row {
    display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap;
  }
  .frm-ouinon-btn {
    flex: 1; min-width: 120px; max-width: 200px;
    display: flex; align-items: center; justify-content: center; gap: 8px;
    padding: 12px 16px; border-radius: 10px; border: 2px solid #cbd5e1;
    background: #fff; font-size: 14px; font-weight: 700; color: #475569;
    cursor: pointer; transition: all 0.15s;
  }
  .frm-ouinon-btn input { position: absolute; opacity: 0; pointer-events: none; }
  .frm-ouinon-btn--oui:has(input:checked) {
    border-color: #15803d; background: #ecfdf5; color: #166534;
  }
  .frm-ouinon-btn--non:has(input:checked) {
    border-color: #dc2626; background: #fef2f2; color: #991b1b;
  }
  .frm-comment-label {
    display: block; font-size: 13px; font-weight: 600; color: #334155;
    margin-bottom: 8px;
  }
  .frm-comment-input {
    width: 100%; box-sizing: border-box; min-height: 140px;
    border: 1px solid #cbd5e1; border-radius: 10px; padding: 12px 14px;
    font-size: 14px; font-family: inherit; line-height: 1.55; resize: vertical;
  }
  .frm-comment-input:focus {
    outline: none; border-color: #15803d;
    box-shadow: 0 0 0 3px rgba(21, 128, 61, 0.1);
  }
  .frm-footer {
    position: fixed; bottom: 0; right: 0;
    left: var(--gov-sidebar-w, 280px);
    background: #fff; padding: 20px 40px; border-top: 1px solid #e2e8f0;
    display: flex; justify-content: space-between; align-items: center; z-index: 1000;
  }
  :global(.gov-collapsed) .frm-footer { left: var(--gov-sidebar-collapsed-w, 72px); }
  .frm-footer-btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 20px; border-radius: 8px; font-size: 14px; font-weight: 600;
    cursor: pointer; border: none;
  }
  .frm-footer-btn--back { background: #f1f5f9; color: #475569; }
  .frm-footer-btn--next { background: #00402f; color: #fff; }
  .frm-footer-btn--next:hover { background: #064e3b; }
  .frm-footer-btn:disabled { opacity: 0.55; cursor: not-allowed; }

  @media (max-width: 1024px) {
    .frm-form-page {
      margin: 0 !important;
      padding: 20px 16px max(120px, calc(96px + env(safe-area-inset-bottom))) !important;
      min-width: 0;
      overflow-x: clip;
      scroll-padding-bottom: max(120px, calc(96px + env(safe-area-inset-bottom)));
    }

    .frm-form-inner {
      max-width: 100%;
    }

    .frm-footer {
      left: 0 !important;
      right: 0 !important;
      padding: 16px max(16px, env(safe-area-inset-right)) max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left));
    }
  }

  @media (max-width: 640px) {
    .frm-form-page {
      padding-bottom: max(200px, calc(168px + env(safe-area-inset-bottom))) !important;
      scroll-padding-bottom: max(200px, calc(168px + env(safe-area-inset-bottom)));
    }

    .frm-footer {
      flex-direction: column;
      align-items: stretch;
      gap: 10px;
    }

    .frm-footer-btn {
      width: 100%;
      justify-content: center;
    }
  }
`;
