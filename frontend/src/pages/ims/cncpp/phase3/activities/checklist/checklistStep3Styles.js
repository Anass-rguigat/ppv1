/** Styles étape 3 — maquettes illustratives pages 1, 2 et 3. */
export const CHECKLIST_STEP3_STYLES = `
  .checklist-step3-slides-head {
    margin-bottom: 28px;
  }

  .checklist-step3-slides-title {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: #0f172a;
    line-height: 1.4;
  }

  .checklist-step3-layout {
    display: flex;
    justify-content: center;
    padding: 8px 0 24px;
    width: 100%;
  }

  /* —— Carrousel de diapositives —— */
  .checklist-step3-carousel {
    width: 100%;
    max-width: 960px;
    margin: 0 auto;
    padding: 20px 24px 24px;
    border: 1px solid #e2e8f0;
    border-radius: 16px;
    background: linear-gradient(180deg, #f8fafc 0%, #ffffff 48%);
    box-shadow: 0 4px 24px rgba(15, 23, 42, 0.06);
  }

  .checklist-step3-carousel-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-bottom: 16px;
  }

  .checklist-step3-carousel-counter {
    margin: 0;
    font-size: 13px;
    font-weight: 600;
    color: #64748b;
    white-space: nowrap;
  }

  .checklist-step3-carousel-counter strong {
    color: #0b5e47;
    font-weight: 800;
  }

  .checklist-step3-carousel-progress {
    flex: 1;
    max-width: 280px;
    height: 6px;
    border-radius: 999px;
    background: #e2e8f0;
    overflow: hidden;
  }

  .checklist-step3-carousel-progress-fill {
    height: 100%;
    border-radius: 999px;
    background: linear-gradient(90deg, #0b5e47, #16a34a);
    transition: width 0.45s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .checklist-step3-carousel-tabs {
    display: flex;
    gap: 8px;
    margin-bottom: 20px;
    padding: 4px;
    border-radius: 12px;
    background: #f1f5f9;
  }

  .checklist-step3-carousel-tab {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 0;
    padding: 10px 12px;
    border: 2px solid transparent;
    border-radius: 10px;
    background: transparent;
    color: #64748b;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.25;
    cursor: pointer;
    transition: background 0.2s, color 0.2s, border-color 0.2s, box-shadow 0.2s;
  }

  .checklist-step3-carousel-tab:hover {
    background: #ffffff;
    color: #0b5e47;
  }

  .checklist-step3-carousel-tab--active {
    background: #ffffff;
    border-color: #0b5e47;
    color: #0b5e47;
    box-shadow: 0 2px 8px rgba(11, 94, 71, 0.12);
  }

  .checklist-step3-carousel-tab-num {
    flex-shrink: 0;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    background: #e2e8f0;
    color: #475569;
    font-size: 11px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s, color 0.2s;
  }

  .checklist-step3-carousel-tab--active .checklist-step3-carousel-tab-num {
    background: #0b5e47;
    color: #ffffff;
  }

  .checklist-step3-carousel-tab-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .checklist-step3-carousel-viewport {
    position: relative;
    overflow: hidden;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    box-shadow: inset 0 1px 3px rgba(15, 23, 42, 0.04);
    transition: height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .checklist-step3-carousel-track {
    display: flex;
    align-items: flex-start;
    width: 100%;
    transition: transform 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    will-change: transform;
  }

  .checklist-step3-carousel-slide {
    flex: 0 0 100%;
    width: 100%;
    min-width: 100%;
    align-self: flex-start;
    padding: 4px;
    box-sizing: border-box;
  }

  .checklist-step3-carousel-slide .checklist-step3-page {
    border: none;
    box-shadow: none;
    margin: 0;
  }

  .checklist-step3-carousel-arrow {
    position: absolute;
    top: 50%;
    z-index: 2;
    transform: translateY(-50%);
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid #e2e8f0;
    background: rgba(255, 255, 255, 0.95);
    color: #0b5e47;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.1);
    transition: background 0.2s, color 0.2s, opacity 0.2s, transform 0.2s;
  }

  .checklist-step3-carousel-arrow:hover:not(:disabled) {
    background: #0b5e47;
    color: #ffffff;
    transform: translateY(-50%) scale(1.04);
  }

  .checklist-step3-carousel-arrow:disabled {
    opacity: 0.35;
    cursor: not-allowed;
    box-shadow: none;
  }

  .checklist-step3-carousel-arrow--prev {
    left: 12px;
  }

  .checklist-step3-carousel-arrow--next {
    right: 12px;
  }

  .checklist-step3-carousel-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px solid #e2e8f0;
  }

  .checklist-step3-carousel-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 10px 18px;
    border-radius: 8px;
    border: none;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.2s, opacity 0.2s;
  }

  .checklist-step3-carousel-btn--prev {
    background: #f1f5f9;
    color: #475569;
  }

  .checklist-step3-carousel-btn--prev:hover:not(:disabled) {
    background: #e2e8f0;
  }

  .checklist-step3-carousel-btn--next {
    background: #0b5e47;
    color: #ffffff;
  }

  .checklist-step3-carousel-btn--next:hover:not(:disabled) {
    background: #064e3b;
  }

  .checklist-step3-carousel-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }

  .checklist-step3-carousel-dots {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .checklist-step3-carousel-dot {
    width: 10px;
    height: 10px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: #cbd5e1;
    cursor: pointer;
    transition: transform 0.2s, background 0.2s, width 0.2s;
  }

  .checklist-step3-carousel-dot:hover {
    background: #94a3b8;
    transform: scale(1.15);
  }

  .checklist-step3-carousel-dot--active {
    width: 28px;
    border-radius: 999px;
    background: #0b5e47;
  }

  .checklist-step3-carousel-hint {
    margin: 14px 0 0;
    font-size: 12px;
    color: #94a3b8;
    text-align: center;
    line-height: 1.45;
  }

  .checklist-step3-page {
    width: 100%;
    padding: 28px 32px 20px;
    border: 2px solid #d1d5db;
    border-radius: 14px;
    background: #ffffff;
    box-shadow: 0 2px 12px rgba(15, 23, 42, 0.04);
  }

  .checklist-step3-page--mockup {
    user-select: text;
    -webkit-user-select: text;
    cursor: auto;
  }

  .checklist-step3-page--mockup p,
  .checklist-step3-page--mockup li,
  .checklist-step3-page--mockup span,
  .checklist-step3-page--mockup h2,
  .checklist-step3-page--mockup h3 {
    cursor: text;
  }

  .checklist-step3-page-banner {
    display: flex;
    justify-content: center;
    margin-bottom: 22px;
  }

  .checklist-step3-page-banner-title {
    margin: 0;
    padding: 10px 28px;
    background: #0b5e47;
    color: #ffffff;
    font-size: 13px;
    font-weight: 700;
    line-height: 1.35;
    text-align: center;
    border-radius: 999px;
    max-width: 100%;
    user-select: text;
  }

  /* —— Champs maquette (libellé à l'intérieur du carré) —— */
  .checklist-step3-form-fields {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 24px;
  }

  .checklist-step3-form-row--dates {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }

  .checklist-step3-field-box {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 40px;
    padding: 12px 14px;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    background: #ffffff;
    box-sizing: border-box;
  }

  .checklist-step3-field-box--large {
    min-height: 56px;
    padding: 14px 16px;
  }

  .checklist-step3-field-box--date {
    position: relative;
    justify-content: center;
    min-height: 44px;
    padding-right: 36px;
  }

  .checklist-step3-field-box--subtitle {
    margin-bottom: 16px;
    min-height: 44px;
    font-style: italic;
  }

  .checklist-step3-field-box--section-head {
    margin-bottom: 14px;
    min-height: 44px;
  }

  .checklist-step3-field-label {
    font-size: 11px;
    font-weight: 700;
    color: #0b5e47;
    line-height: 1.35;
    text-align: center;
    user-select: text;
  }

  .checklist-step3-field-label--in-box {
    display: block;
    margin-bottom: 12px;
  }

  .checklist-step3-field-label--underline {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .checklist-step3-field-calendar {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    color: #0b5e47;
    flex-shrink: 0;
    pointer-events: none;
  }

  .checklist-step3-executive {
    margin-top: 8px;
  }

  .checklist-step3-decision-row {
    display: flex;
    align-items: stretch;
    gap: 0;
    margin-bottom: 14px;
    border-radius: 6px;
    overflow: hidden;
    border: 1px solid #d1d5db;
  }

  .checklist-step3-decision-badge {
    flex-shrink: 0;
    padding: 10px 14px;
    background: #0b5e47;
    color: #ffffff;
    font-size: 11px;
    font-weight: 800;
    display: flex;
    align-items: center;
  }

  .checklist-step3-decision-value {
    flex: 1;
    padding: 10px 14px;
    background: #f1f5f9;
    font-size: 11px;
    font-style: italic;
    color: #475569;
    display: flex;
    align-items: center;
    user-select: text;
  }

  .checklist-step3-summary-box {
    padding: 16px 18px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    background: #ffffff;
  }

  .checklist-step3-summary-box .checklist-step3-field-label--in-box {
    margin-bottom: 14px;
  }

  .checklist-step3-summary-box p {
    margin: 0;
    font-size: 10px;
    line-height: 1.55;
    color: #64748b;
    user-select: text;
  }

  /* —— Page 2 —— */
  .checklist-step3-alignment-table {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-bottom: 8px;
  }

  .checklist-step3-alignment-row {
    display: grid;
    grid-template-columns: minmax(120px, 0.9fr) 1fr auto;
    gap: 10px;
    align-items: stretch;
    min-height: 88px;
  }

  .checklist-step3-alignment-label {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 10px 8px;
    border-radius: 8px 0 0 8px;
    font-size: 9px;
    font-weight: 700;
    color: #ffffff;
    text-align: center;
    line-height: 1.3;
  }

  .checklist-step3-alignment-label--blue-dark { background: #1e3a5f; }
  .checklist-step3-alignment-label--blue-light { background: #3b82c4; }
  .checklist-step3-alignment-label--grey { background: #6b7280; }
  .checklist-step3-alignment-label--green { background: #0b5e47; }
  .checklist-step3-alignment-label--amber { background: #d97706; }

  .checklist-step3-alignment-comments {
    padding: 12px 14px;
    border: 1px solid #e5e7eb;
    border-radius: 0 8px 8px 0;
    background: #ffffff;
    display: flex;
    align-items: flex-start;
  }

  .checklist-step3-alignment-comments ul {
    margin: 0;
    padding: 0 0 0 14px;
    font-size: 9px;
    line-height: 1.5;
    color: #64748b;
    font-style: italic;
    user-select: text;
  }

  .checklist-step3-alignment-comments li {
    margin-bottom: 6px;
    user-select: text;
  }

  .checklist-step3-alignment-label {
    user-select: text;
  }

  .checklist-step3-alignment-comments li:last-child {
    margin-bottom: 0;
  }

  .checklist-step3-alignment-status {
    display: flex;
    flex-direction: column;
    gap: 6px;
    justify-content: center;
    padding: 4px 2px;
  }

  .checklist-step3-status-sq {
    width: 18px;
    height: 18px;
    border-radius: 3px;
    flex-shrink: 0;
  }

  .checklist-step3-status-sq--green { background: #22c55e; }
  .checklist-step3-status-sq--amber { background: #eab308; }
  .checklist-step3-status-sq--red { background: #ef4444; }

  /* —— Page 3 —— */
  .checklist-step3-notation-section {
    margin-bottom: 28px;
  }

  .checklist-step3-notation-table {
    display: flex;
    flex-direction: column;
    width: 100%;
    gap: 0;
  }

  .checklist-step3-notation-header,
  .checklist-step3-notation-row {
    display: grid;
    grid-template-columns: minmax(200px, 1fr) auto;
    align-items: center;
    column-gap: 24px;
    padding: 6px 0;
  }

  .checklist-step3-notation-header {
    padding-bottom: 10px;
    margin-bottom: 4px;
    border-bottom: 1px solid #e5e7eb;
  }

  .checklist-step3-notation-cell {
    display: flex;
    align-items: center;
    font-size: 11px;
    line-height: 1.35;
  }

  .checklist-step3-notation-cell--corner {
    font-weight: 800;
    color: #0b5e47;
    font-size: 11px;
    justify-content: center;
    min-height: 40px;
    padding: 10px 14px;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    background: #ffffff;
    user-select: text;
  }

  .checklist-step3-notation-cell--notation-head {
    flex-direction: column;
    align-items: center;
    gap: 8px;
    justify-content: center;
    min-width: 140px;
  }

  .checklist-step3-notation-head-label {
    font-weight: 800;
    color: #0b5e47;
    font-size: 11px;
    user-select: text;
  }

  .checklist-step3-notation-cell--notation-head {
    padding: 10px 14px;
    border: 1px solid #d1d5db;
    border-radius: 6px;
    background: #ffffff;
    min-height: 40px;
  }

  .checklist-step3-notation-head-scores,
  .checklist-step3-score-boxes {
    display: flex;
    gap: 14px;
    align-items: center;
    justify-content: center;
  }

  .checklist-step3-score-box {
    width: 32px;
    height: 32px;
    border: 1.5px solid #94a3b8;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
    color: #64748b;
    background: #ffffff;
    flex-shrink: 0;
    user-select: text;
  }

  .checklist-step3-score-box--head {
    color: #334155;
  }

  .checklist-step3-notation-cell--principle {
    padding: 4px 0;
  }

  .checklist-step3-principle-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    width: 100%;
    min-height: 38px;
    padding: 8px 16px;
    border-radius: 10px;
    font-size: 11px;
    font-weight: 700;
    color: #ffffff;
    text-align: center;
    line-height: 1.25;
    user-select: text;
  }

  .checklist-step3-principle-pill-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    opacity: 0.95;
  }

  .checklist-step3-principle-pill--blue-dark { background: #1e3a5f; }
  .checklist-step3-principle-pill--blue-light { background: #3b82c4; }
  .checklist-step3-principle-pill--grey { background: #6b7280; }
  .checklist-step3-principle-pill--green { background: #0b5e47; }
  .checklist-step3-principle-pill--amber { background: #d97706; }

  .checklist-step3-notation-cell--scores {
    justify-content: center;
    min-width: 140px;
  }

  .checklist-step3-actions-section {
    margin-bottom: 24px;
  }

  .checklist-step3-section-title {
    margin: 0 0 14px;
    font-size: 13px;
    font-weight: 800;
    color: #64748b;
    text-align: center;
    line-height: 1.35;
  }

  .checklist-step3-section-title--green {
    color: #0b5e47;
    font-size: 12px;
  }

  .checklist-step3-decisions-pills {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 12px;
    justify-content: center;
    align-items: stretch;
    width: 100%;
  }

  .checklist-step3-decision-pill {
    flex: 1 1 0;
    min-width: 180px;
    max-width: 280px;
    padding: 14px 12px;
    border-radius: 12px;
    font-size: 10px;
    font-weight: 700;
    line-height: 1.35;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid transparent;
    user-select: text;
  }

  .checklist-step3-decision-pill--green {
    background: #bbf7d0;
    color: #14532d;
    border-color: #86efac;
  }

  .checklist-step3-decision-pill--amber {
    background: #fde68a;
    color: #78350f;
    border-color: #fcd34d;
  }

  .checklist-step3-decision-pill--red {
    background: #fecdd3;
    color: #881337;
    border-color: #fda4af;
  }

  .checklist-step3-feedback-section {
    margin-top: 8px;
  }

  .checklist-step3-feedback-box {
    padding: 16px 20px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    background: #ffffff;
  }

  .checklist-step3-feedback-examples {
    margin: 0 0 10px;
    font-size: 10px;
    font-weight: 700;
    color: #475569;
    line-height: 1.4;
    user-select: text;
  }

  .checklist-step3-feedback-list {
    margin: 0;
    padding: 0 0 0 18px;
    font-size: 10px;
    line-height: 1.55;
    color: #475569;
    user-select: text;
  }

  .checklist-step3-feedback-list li {
    user-select: text;
  }

  .checklist-step3-feedback-list li {
    margin-bottom: 10px;
  }

  .checklist-step3-feedback-list li:last-child {
    margin-bottom: 0;
  }

  .checklist-step3-page-footer {
    margin-top: 20px;
    padding-top: 12px;
    text-align: center;
    font-size: 10px;
    font-weight: 600;
    color: #94a3b8;
  }

  .checklist-step3-page-footer span {
    display: inline-block;
    min-width: 52px;
    padding: 4px 12px;
    border: 1px solid #86efac;
    border-radius: 4px;
    background: #ecfdf5;
    color: #0b5e47;
    font-weight: 600;
  }

  @media (max-width: 720px) {
    .checklist-step3-carousel {
      padding: 16px 12px 20px;
    }

    .checklist-step3-carousel-meta {
      flex-direction: column;
      align-items: flex-start;
    }

    .checklist-step3-carousel-progress {
      width: 100%;
      max-width: none;
    }

    .checklist-step3-carousel-tabs {
      flex-direction: column;
    }

    .checklist-step3-carousel-tab-label {
      white-space: normal;
      text-align: left;
    }

    .checklist-step3-carousel-arrow {
      width: 36px;
      height: 36px;
    }

    .checklist-step3-carousel-arrow--prev {
      left: 6px;
    }

    .checklist-step3-carousel-arrow--next {
      right: 6px;
    }

    .checklist-step3-carousel-footer {
      flex-wrap: wrap;
      justify-content: center;
    }

    .checklist-step3-carousel-btn {
      flex: 1 1 40%;
      justify-content: center;
    }

    .checklist-step3-carousel-dots {
      order: -1;
      width: 100%;
      justify-content: center;
      margin-bottom: 4px;
    }

    .checklist-step3-page {
      padding: 20px 16px 16px;
    }

    .checklist-step3-form-row--dates {
      grid-template-columns: 1fr;
    }

    .checklist-step3-alignment-row {
      grid-template-columns: 1fr auto;
      grid-template-rows: auto 1fr;
    }

    .checklist-step3-alignment-label {
      grid-column: 1 / -1;
      border-radius: 8px 8px 0 0;
    }

    .checklist-step3-alignment-comments {
      border-radius: 0 0 0 8px;
    }

    .checklist-step3-notation-header,
    .checklist-step3-notation-row {
      grid-template-columns: 1fr;
      row-gap: 8px;
    }

    .checklist-step3-notation-cell--scores {
      justify-content: flex-start;
      min-width: 0;
    }

    .checklist-step3-decisions-pills {
      flex-direction: column;
      align-items: stretch;
    }

    .checklist-step3-decision-pill {
      max-width: none;
    }
  }
`;
