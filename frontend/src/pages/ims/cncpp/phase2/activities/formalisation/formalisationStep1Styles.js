/** Styles étape 1 — processus de priorisation (formalisation). */
export const FORMALISATION_STEP1_STYLES = `
  .formal-flow-block {
    --formal-options-w: 248px;
    --formal-arrow-w: 44px;
    --formal-flow-gap: 20px;
    display: grid;
    grid-template-columns: var(--formal-options-w) var(--formal-arrow-w) 1fr;
    grid-template-rows: auto minmax(440px, auto);
    column-gap: var(--formal-flow-gap);
    row-gap: 14px;
    align-items: stretch;
    width: 100%;
  }

  .formal-flow-block__label-options {
    grid-column: 1;
    grid-row: 1;
    min-width: 0;
  }

  .formal-flow-block__label-spacer {
    grid-column: 2;
    grid-row: 1;
    flex: 0 0 var(--formal-arrow-w);
    min-width: var(--formal-arrow-w);
  }

  .formal-flow-block__label-process {
    grid-column: 3;
    grid-row: 1;
    min-width: 0;
  }

  .formal-flow-block__options {
    grid-column: 1;
    grid-row: 2;
    min-width: 0;
    display: flex;
  }

  .formal-flow-block__arrow {
    grid-column: 2;
    grid-row: 2;
  }

  .formal-flow-block__process {
    grid-column: 3;
    grid-row: 2;
    min-width: 0;
  }

  .formal-flow-labels {
    display: flex;
    align-items: center;
    gap: var(--formal-flow-gap);
    margin: 0 0 14px;
    width: 100%;
    color: #1e4d2b;
  }

  .formal-label-rail-slot--options {
    flex: 0 0 var(--formal-options-w);
    min-width: var(--formal-options-w);
  }

  .formal-flow-label-spacer {
    flex: 0 0 var(--formal-arrow-w);
    min-width: var(--formal-arrow-w);
  }

  .formal-label-rail-slot--process {
    flex: 1;
    min-width: 0;
  }

  .formal-label-rail {
    display: flex;
    align-items: center;
    width: 100%;
    color: inherit;
  }

  .formal-label-rail-line {
    flex: 1;
    height: 2px;
    background: currentColor;
    min-width: 6px;
  }

  .formal-label-rail-dot {
    flex-shrink: 0;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: currentColor;
  }

  .formal-label-rail-text {
    flex-shrink: 0;
    padding: 0 10px;
    font-size: 14px;
    font-weight: 800;
    text-align: center;
    line-height: 1.25;
    color: #1e4d2b;
    white-space: nowrap;
  }

  .formal-label-rail-text--stacked {
    display: flex;
    flex-direction: column;
    align-items: center;
    white-space: normal;
  }

  .formal-label-rail-text--stacked span {
    display: block;
  }

  /* Options ← → Steps */
  .formal-flow-block__options .formal-options-panel,
  .formal-options-panel {
    flex: 0 0 var(--formal-options-w);
    min-width: var(--formal-options-w);
    width: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 18px 14px 18px 10px;
    background: #f4f3f0;
    border: 1px solid #e8e6e1;
    border-radius: 14px;
    align-self: stretch;
  }

  .formal-options-track {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding-left: 26px;
    flex-shrink: 0;
  }

  .formal-options-track::before {
    content: "";
    position: absolute;
    left: 9px;
    top: 35px;
    bottom: 35px;
    width: 2px;
    background: #0b5e47;
    border-radius: 1px;
    z-index: 0;
  }

  .formal-option-card {
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    gap: 14px;
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 12px;
    padding: 12px 14px 12px 12px;
    box-shadow: 0 1px 4px rgba(15, 23, 42, 0.05);
  }

  .formal-option-card::before {
    content: "";
    position: absolute;
    left: -21px;
    top: 50%;
    transform: translateY(-50%);
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: #0b5e47;
    z-index: 3;
    box-shadow: 0 0 0 3px #f4f3f0;
  }

  .formal-option-card::after {
    content: "";
    position: absolute;
    left: -12px;
    top: 50%;
    transform: translateY(-50%);
    width: 12px;
    height: 2px;
    background: #0b5e47;
    z-index: 2;
  }

  .formal-option-icon {
    flex-shrink: 0;
    width: 46px;
    height: 46px;
    border-radius: 10px;
    background: linear-gradient(160deg, #0f6b52 0%, #0b5e47 45%, #094a3c 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffffff;
    box-shadow:
      inset 0 1px 0 rgba(255, 255, 255, 0.18),
      0 2px 4px rgba(11, 94, 71, 0.2);
  }

  .formal-option-label {
    font-size: 15px;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.2;
  }

  .formal-flow-arrow {
    flex: 0 0 var(--formal-arrow-w);
    min-width: var(--formal-arrow-w);
    display: flex;
    align-items: center;
    justify-content: center;
    align-self: center;
    color: #00402f;
  }

  .formal-process-wrap {
    flex: 1;
    min-width: 0;
  }

  /* Panneau fusionné : chevron header + corps 3 colonnes */
  .formal-process-merged {
    border-radius: 14px;
    overflow: visible;
    border: 1px solid #c5ddd2;
    box-shadow: 0 4px 16px rgba(0, 64, 47, 0.08);
  }

  .formal-process-merged .formal-prior-body {
    border-radius: 0 0 14px 14px;
    overflow: hidden;
  }

  .formal-prior-header {
    --formal-header-green: #0b5e47;
    display: flex;
    margin: 0;
    padding: 0;
    list-style: none;
    overflow: hidden;
    background: #ffffff;
    gap: 0;
    min-height: 80px;
  }

  .formal-prior-header-vrule {
    flex: 0 0 2px;
    width: 2px;
    min-width: 2px;
    align-self: stretch;
    background: #ffffff;
    margin: 0;
    padding: 0;
    z-index: 5;
  }

  .formal-prior-header-seg {
    flex: 1;
    position: relative;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 14px 44px 14px 18px;
    color: #ffffff;
    font-size: 11.5px;
    font-weight: 700;
    line-height: 1.32;
    background: var(--formal-header-green);
    min-height: 72px;
  }

  /* Segment 1 : bord gauche plat, pointe chevron à droite */
  .formal-prior-header-seg--1 {
    z-index: 3;
    padding-left: 20px;
    padding-right: 44px;
    clip-path: polygon(
      0 0,
      calc(100% - 22px) 0,
      100% 50%,
      calc(100% - 22px) 100%,
      0 100%
    );
  }

  /* Segment 2 : encoche gauche + pointe droite */
  .formal-prior-header-seg--2 {
    z-index: 2;
    padding-left: 36px;
    padding-right: 48px;
    clip-path: polygon(
      0 0,
      calc(100% - 22px) 0,
      100% 50%,
      calc(100% - 22px) 100%,
      0 100%,
      22px 50%
    );
  }

  /* Segment 3 : encoche gauche + pointe finale */
  .formal-prior-header-seg--3 {
    z-index: 1;
    padding-left: 36px;
    padding-right: 50px;
    clip-path: polygon(
      0 0,
      calc(100% - 28px) 0,
      100% 50%,
      calc(100% - 28px) 100%,
      0 100%,
      22px 50%
    );
  }

  .formal-prior-header-num {
    flex-shrink: 0;
    width: 34px;
    height: 34px;
    border-radius: 50%;
    background: var(--formal-header-green);
    color: #ffffff;
    font-size: 15px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2.5px solid #ffffff;
    box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
  }

  .formal-prior-header-text {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 1px;
    flex: 0 1 auto;
    min-width: 0;
    text-align: left;
    line-height: 1.32;
  }

  .formal-prior-header-text span {
    display: block;
  }

  .formal-prior-body {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    position: relative;
    background: linear-gradient(180deg, #f0f7f4 0%, #f5f9f7 100%);
    padding: 8px 0 28px;
    min-height: 320px;
  }

  .formal-prior-col {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 24px 22px 8px;
    position: relative;
    min-width: 0;
  }

  .formal-prior-col:not(:last-child)::after {
    content: "";
    position: absolute;
    right: 0;
    top: 8%;
    bottom: 8%;
    border-right: 2px dashed #94a3b8;
  }

  .formal-prior-col-chevron {
    position: absolute;
    left: -11px;
    top: 52px;
    color: #1a5c45;
    z-index: 2;
    background: #f0f7f4;
    border-radius: 50%;
    padding: 1px;
  }

  .formal-prior-col-icon-outer {
    width: 96px;
    height: 96px;
    border-radius: 50%;
    border: 2px dashed #7fa896;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 18px;
    background: transparent;
  }

  .formal-prior-col-icon-inner {
    width: 68px;
    height: 68px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 30%, #e8f5ee 0%, #d4ebe0 100%);
    border: 1px solid #b8d9c8;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #1a5c45;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6);
  }

  .formal-prior-col-connector {
    display: flex;
    align-items: center;
    width: 100%;
    max-width: 220px;
    margin-bottom: 20px;
  }

  .formal-prior-col-connector::before,
  .formal-prior-col-connector::after {
    content: "";
    flex: 1;
    height: 2px;
    background: #1a5c45;
    opacity: 0.45;
  }

  .formal-prior-col-connector-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: #b8dcc8;
    border: 2px solid #1a5c45;
    flex-shrink: 0;
  }

  .formal-prior-col-bullets {
    margin: 0;
    padding: 0 4px;
    list-style: none;
    width: 100%;
    max-width: 300px;
  }

  .formal-prior-col-bullets li {
    position: relative;
    padding-left: 14px;
    margin-bottom: 14px;
    font-size: 12px;
    color: #334155;
    line-height: 1.55;
    text-align: left;
  }

  .formal-prior-col-bullets li:last-child {
    margin-bottom: 0;
  }

  .formal-prior-col-bullets li::before {
    content: "";
    position: absolute;
    left: 0;
    top: 7px;
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: #1a5c45;
  }

  .formal-prior-col-bullets strong {
    font-weight: 800;
    color: #0f172a;
  }

  @media (max-width: 1100px) {
    .formal-flow-block {
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-height: 0;
    }

    .formal-flow-block__label-spacer {
      display: none;
    }

    .formal-label-rail-text {
      white-space: normal;
    }

    .formal-flow-block__options .formal-options-panel,
    .formal-options-panel {
      flex: none;
      min-width: 0;
      width: 100%;
    }

    .formal-flow-block__arrow.formal-flow-arrow {
      transform: rotate(90deg);
      align-self: center;
    }

    .formal-prior-header {
      flex-direction: column;
    }

    .formal-prior-header-seg,
    .formal-prior-header-seg--1,
    .formal-prior-header-seg--2,
    .formal-prior-header-seg--3 {
      clip-path: none;
      margin-right: 0;
      padding: 20px 16px 16px;
    }

    .formal-prior-header-vrule {
      display: none;
    }

    .formal-prior-header-seg {
      flex-direction: row;
      justify-content: flex-start;
      padding: 14px 16px;
    }

    .formal-prior-body {
      grid-template-columns: 1fr;
    }

    .formal-prior-col-chevron {
      display: none;
    }

    .formal-prior-col:not(:last-child)::after {
      display: none;
    }
  }
`;
