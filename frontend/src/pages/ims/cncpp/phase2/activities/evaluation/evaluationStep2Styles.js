/** Styles étape 2 —  (ruban + cercle + contenu). */
export const EVALUATION_STEP2_STYLES = `
  .eval-step2-columns {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    align-items: start;
  }

  .eval-step2-col {
    display: flex;
    flex-direction: column;
    gap: 20px;
    min-width: 0;
  }

  .cadrage-card {
    --cadrage-green: #0b5e47;
    position: relative;
    display: flex;
    align-items: flex-start;
    background: transparent;
    border: none;
    box-shadow: none;
    min-height: 110px;
    width: 100%;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
  }

  .cadrage-card-icon-container {
    position: relative;
    width: 72px;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-shrink: 0;
    z-index: 3;
    margin-top: 4px; /* Perfectly centers the circular badge with the title text row */
  }

  .cadrage-card-icon-badge {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #ffffff 0%, #faf9f5 100%);
    border: 1px solid #e1e0d8;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--cadrage-green);
    box-shadow: 
      0 4px 10px rgba(11, 94, 71, 0.06),
      0 1px 3px rgba(0, 0, 0, 0.02);
    transition: 
      transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), 
      border-color 0.4s ease, 
      box-shadow 0.4s ease;
  }

  .cadrage-card:hover .cadrage-card-icon-badge {
    transform: scale(1.1) rotate(6deg);
    border-color: var(--cadrage-green);
    box-shadow: 0 8px 20px rgba(11, 94, 71, 0.12);
  }

  .cadrage-card-content {
    flex: 1;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 18px;
    padding: 20px 22px;
    box-shadow: 
      0 4px 6px -1px rgba(0, 0, 0, 0.02),
      0 10px 20px -8px rgba(15, 23, 42, 0.04);
    transition: 
      transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), 
      box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1), 
      border-color 0.4s cubic-bezier(0.16, 1, 0.3, 1);
    z-index: 2;
    min-width: 0;
  }

  .cadrage-card:hover .cadrage-card-content {
    transform: translateY(-4px) scale(1.008);
    box-shadow: 
      0 16px 36px -10px rgba(11, 94, 71, 0.12),
      0 6px 16px -6px rgba(0, 0, 0, 0.02);
    border-color: var(--cadrage-green);
  }

  .cadrage-card-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
  }

  .cadrage-card-num-badge {
    flex-shrink: 0;
    background: var(--cadrage-green);
    color: #ffffff;
    font-size: 12.5px;
    font-weight: 800;
    width: 22px;
    height: 22px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 4px rgba(11, 94, 71, 0.12);
  }

  .cadrage-card-title {
    margin: 0;
    font-size: 13.5px;
    font-weight: 800;
    color: var(--cadrage-green);
    line-height: 1.35;
    letter-spacing: -0.015em;
    text-transform: uppercase;
  }

  .cadrage-card-bullets {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .cadrage-bullet-item {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    margin-bottom: 8px;
  }

  .cadrage-bullet-item:last-child {
    margin-bottom: 0;
  }

  .cadrage-bullet-dot {
    flex-shrink: 0;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--cadrage-green);
    margin-top: 6px;
    box-shadow: 0 0 0 2px rgba(11, 94, 71, 0.15);
  }

  .cadrage-bullet-text {
    font-size: 12.5px;
    color: #475569;
    line-height: 1.5;
  }

  @media (max-width: 1100px) {
    .eval-step2-columns {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 480px) {
    .cadrage-card {
      flex-direction: column;
      align-items: flex-start;
    }
    .cadrage-card-icon-container {
      width: 100%;
      justify-content: flex-start;
      margin-left: 12px;
      margin-bottom: -16px;
    }
    .cadrage-card-icon-badge {
      width: 44px;
      height: 44px;
    }
  }
`;
