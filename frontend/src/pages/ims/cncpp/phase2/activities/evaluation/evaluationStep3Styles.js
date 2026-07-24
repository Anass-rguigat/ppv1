/** Styles étape 3 — alignés sur la maquette (4 cartes principes de rédaction). */
export const EVALUATION_STEP3_STYLES = `
  .eval-step3-panel {
    position: relative;
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
    margin-bottom: 0 !important;
  }

  .eval-step3-badge {
    position: absolute;
    top: 0;
    right: 0;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 600;
    color: #64748b;
    z-index: 2;
  }

  .eval-step3-header {
    margin: 0 56px 24px 0;
    padding-left: 14px;
    border-left: 3px solid #dc2626;
  }

  .eval-step3-main-title {
    margin: 0;
    font-size: 20px;
    font-weight: 700;
    color: #00402f;
    line-height: 1.4;
    letter-spacing: -0.01em;
  }

  .eval-step3-cards {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 20px;
    align-items: stretch;
    padding: 12px 0;
  }

  .principle-card {
    --principle-green: #0b5e47;
    position: relative;
    display: flex;
    flex-direction: column;
    background: #ffffff;
    border: 1px solid #e1e0d8;
    border-radius: 20px;
    overflow: hidden;
    min-height: 400px;
    box-shadow: 
      0 4px 6px -1px rgba(0, 0, 0, 0.02),
      0 10px 24px -10px rgba(11, 94, 71, 0.06),
      0 20px 40px -15px rgba(0, 0, 0, 0.03);
    transition: 
      transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), 
      box-shadow 0.5s cubic-bezier(0.16, 1, 0.3, 1), 
      border-color 0.5s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .principle-card:hover {
    transform: translateY(-8px) scale(1.015);
    box-shadow: 
      0 20px 48px -12px rgba(11, 94, 71, 0.14), 
      0 10px 20px -8px rgba(0, 0, 0, 0.04),
      inset 0 0 0 1px rgba(11, 94, 71, 0.05);
    border-color: var(--principle-green);
  }

  .principle-card-header {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 20px 22px;
    background: linear-gradient(135deg, #0b5e47 0%, #064433 100%);
    min-height: 72px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  }

  .principle-card-header-icon {
    position: relative;
    z-index: 2;
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.12);
    border: 1px solid rgba(255, 255, 255, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    transition: 
      transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), 
      border-color 0.4s ease, 
      background-color 0.4s ease;
  }

  .principle-card:hover .principle-card-header-icon {
    transform: rotate(12deg) scale(1.08);
    border-color: rgba(255, 255, 255, 0.5);
    background-color: rgba(255, 255, 255, 0.2);
  }

  .principle-card-header-title {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: #ffffff;
    line-height: 1.35;
    letter-spacing: -0.015em;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
  }

  .principle-card-body {
    position: relative;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 26px 22px;
    background: linear-gradient(to bottom, #ffffff 0%, #faf8f0 100%);
    min-height: 0;
  }

  .principle-card-bullets {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .principle-bullet-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 16px;
  }

  .principle-bullet-item:last-child {
    margin-bottom: 0;
  }

  .principle-bullet-dot {
    flex-shrink: 0;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--principle-green);
    margin-top: 7px;
    box-shadow: 0 0 0 3px rgba(11, 94, 71, 0.15);
  }

  .principle-bullet-text {
    font-size: 13.5px;
    color: #334155;
    line-height: 1.6;
  }

  .principle-bullet-text strong {
    font-weight: 700;
    color: var(--principle-green);
  }

  .principle-card-watermark {
    position: relative;
    margin: 22px auto 0;
    width: 76px;
    height: 76px;
    border-radius: 50%;
    background: radial-gradient(circle, #eaf4eb 0%, #d5eadc 100%);
    border: 1px dashed rgba(11, 94, 71, 0.2);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--principle-green);
    opacity: 0.95;
    pointer-events: none;
    flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(11, 94, 71, 0.04);
  }

  .principle-card-model-footer {
    position: relative;
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px dashed rgba(165, 28, 28, 0.15);
    text-align: center;
  }

  .principle-card-model-footer-text {
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }

  .principle-card-model-footer-line {
    display: block;
    font-size: 11.5px;
    line-height: 1.45;
    color: #a51c1c;
    font-weight: 700;
    font-style: italic;
  }



  @media (max-width: 1200px) {
    .eval-step3-cards {
      grid-template-columns: repeat(2, 1fr);
    }
  }

  @media (max-width: 640px) {
    .eval-step3-cards {
      grid-template-columns: 1fr;
    }

    .eval-step3-badge {
      position: static;
      margin: 0 0 12px auto;
    }

    .eval-step3-header {
      margin-right: 0;
    }
  }
`;
