/** Styles grille étape 1 — partagés entre InterdependancesPage et le cadrage guidé. */
export const INTERDEP_STEP1_GUIDE_STYLES = `
  .cg-interdep-step1,
  .main-content.step1-grid {
    display: grid;
    grid-template-columns: 340px 1fr;
    gap: 20px;
    margin-bottom: 24px;
    width: 100%;
  }
  .objectifs-card {
    background: #ffffff;
    border-radius: 16px;
    border: 1px solid #e2e8f0;
    overflow: hidden;
  }
  .card-header-green {
    background: #00402f;
    color: #ffffff;
    padding: 16px 20px;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .card-header-green h3 {
    margin: 0;
    font-size: 16px;
    font-weight: 700;
  }
  .card-body {
    padding: 20px;
  }
  .intro-text {
    font-size: 13px;
    line-height: 1.6;
    color: #475569;
    margin-bottom: 24px;
  }
  .goal-item {
    display: flex;
    gap: 16px;
    margin-bottom: 24px;
    padding: 16px;
    border-radius: 12px;
    border: 1px solid #f1f5f9;
    transition: transform 0.2s;
  }
  .goal-item:hover {
    transform: translateX(4px);
    border-color: #e2e8f0;
  }
  .goal-icon {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    background: #f8fafc;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    color: #16a34a;
  }
  .goal-content h4 {
    margin: 0 0 4px 0;
    font-size: 13px;
    font-weight: 700;
    color: #1e293b;
  }
  .goal-content p {
    margin: 0;
    font-size: 12px;
    color: #64748b;
    line-height: 1.5;
  }
  .structure-card {
    background: #ffffff;
    border-radius: 16px;
    border: 1px solid #e2e8f0;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 24px;
  }
  .structure-title-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .structure-title-row h3 {
    margin: 0;
    font-size: 18px;
    font-weight: 700;
  }
  .structure-section {
    display: grid;
    grid-template-columns: 48px 1fr 220px;
    gap: 20px;
    align-items: stretch;
  }
  .vertical-label {
    background: #00402f;
    color: #ffffff;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 12px 0;
    font-size: 14px;
    font-weight: 700;
    writing-mode: vertical-rl;
    transform: rotate(180deg);
  }
  .matrix-preview {
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    display: flex;
    flex-direction: column;
  }
  .matrix-header {
    display: grid;
    grid-template-columns: 100px 1fr 1fr 1fr 60px;
    background: #f8fafc;
    border-bottom: 1px solid #e2e8f0;
    padding: 8px;
    font-size: 11px;
    font-weight: 700;
    color: #64748b;
    text-align: center;
  }
  .matrix-row {
    display: grid;
    grid-template-columns: 100px 1fr 1fr 1fr 60px;
    padding: 8px;
    font-size: 11px;
    align-items: center;
    text-align: center;
  }
  .cell-xx { background: #ffffff; border: 1px solid #e2e8f0; padding: 8px; color: #1e293b; font-style: italic; }
  .cell-red-dark { background: #b91c1c; color: #ffffff; padding: 8px; font-weight: 700; font-style: italic; }
  .cell-red-light { background: #fecaca; color: #1e293b; padding: 8px; font-style: italic; }
  .cell-green-dark { background: #15803d; color: #ffffff; padding: 8px; font-weight: 700; font-style: italic; }
  .cell-green-light { background: #dcfce7; color: #1e293b; padding: 8px; font-style: italic; }
  .cell-yellow { background: #facc15; color: #1e293b; padding: 8px; font-style: italic; }
  .side-info-card {
    background: #f8fafc;
    border-radius: 12px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    border: 1px solid #f1f5f9;
  }
  .side-info-card h5 {
    margin: 12px 0 0 0;
    font-size: 12px;
    font-weight: 700;
    color: #1e293b;
    line-height: 1.5;
  }
  .side-info-card span {
    color: #16a34a;
    font-weight: 700;
  }
  .legend-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px 40px;
    padding-top: 16px;
    border-top: 1px solid #f1f5f9;
  }
  .legend-item {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 13px;
    font-weight: 500;
    color: #1e293b;
  }
  .legend-box {
    width: 24px;
    height: 16px;
    border-radius: 2px;
  }
  .info-alert-box {
    background: #f4fcf7;
    border-radius: 12px;
    padding: 16px 20px;
    display: flex;
    align-items: center;
    gap: 16px;
    border: 1px solid #dcfce7;
  }
  .info-alert-text {
    font-size: 13px;
    font-weight: 600;
    color: #00402f;
    line-height: 1.5;
  }
  .info-alert-text em {
    color: #16a34a;
    font-style: normal;
  }
  @media (max-width: 1100px) {
    .cg-interdep-step1,
    .main-content.step1-grid {
      grid-template-columns: 1fr;
    }
    .structure-section {
      grid-template-columns: 1fr;
    }
    .vertical-label {
      writing-mode: horizontal-tb;
      transform: none;
      padding: 10px 16px;
    }
  }
`;
