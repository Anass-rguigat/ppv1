import React from "react";
import { ChevronRight } from "lucide-react";

export const CNC_PP_VERIFY_VIEW_CSS = `
  .pp-verify-view {
    font-family: "Inter", system-ui, sans-serif;
    color: #0f172a;
  }

  .pp-verify-politique {
    margin-bottom: 28px;
    padding-bottom: 28px;
    border-bottom: 1px solid #e2e8f0;
  }

  .pp-verify-summary {
    margin: 0 0 20px;
    padding: 12px 16px;
    border-radius: 12px;
    border: 1px solid #bbf7d0;
    background: #f0fdf4;
    font-size: 13px;
    font-weight: 600;
    color: #166534;
    line-height: 1.5;
  }

  .pp-verify-summary strong {
    font-weight: 800;
    color: #064e3b;
  }

  .pp-verify-sections {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .pp-verify-section {
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    overflow: hidden;
    background: #fff;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  }

  .pp-verify-section-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 18px;
    background: linear-gradient(90deg, #f8fafc 0%, #fff 100%);
    border-bottom: 1px solid #f1f5f9;
  }

  .pp-verify-section-icon {
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #15803d;
    background: #ecfdf5;
    border: 1px solid #bbf7d0;
  }

  .pp-verify-section-title {
    margin: 0;
    font-size: 14px;
    font-weight: 800;
    color: #064e3b;
    letter-spacing: -0.01em;
  }

  .pp-verify-section-body {
    padding: 4px 18px 8px;
  }

  .pp-verify-row {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    min-width: 0;
    padding: 14px 0;
    border-bottom: 1px solid #f1f5f9;
  }

  .pp-verify-row:last-child {
    border-bottom: none;
    padding-bottom: 12px;
  }

  .pp-verify-row-label {
    flex: 0 0 min(34%, 300px);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: #64748b;
    line-height: 1.45;
  }

  .pp-verify-row-value {
    flex: 1;
    min-width: 0;
    font-size: 14px;
    font-weight: 600;
    color: #0f172a;
    line-height: 1.55;
    white-space: pre-wrap;
  }

  .pp-verify-row-value--empty {
    font-weight: 500;
    font-style: italic;
    color: #94a3b8;
  }

  .pp-verify-note-picker {
    margin-bottom: 20px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .pp-verify-note-picker label {
    font-size: 13px;
    font-weight: 600;
    color: #334155;
  }

  .pp-verify-note-picker select {
    font: inherit;
    font-size: 14px;
    padding: 8px 12px;
    border-radius: 10px;
    border: 1px solid #cbd5e1;
    background: #fff;
    color: #0f172a;
    min-width: 220px;
  }

  .pp-verify-collapses {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .pp-verify-collapse {
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    overflow: hidden;
    background: #fff;
    box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
  }

  .pp-verify-collapse-summary {
    list-style: none;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 18px;
    cursor: pointer;
    background: linear-gradient(90deg, #f8fafc 0%, #fff 100%);
    border-bottom: 1px solid transparent;
  }

  .pp-verify-collapse-summary::-webkit-details-marker {
    display: none;
  }

  .pp-verify-collapse[open] .pp-verify-collapse-summary {
    border-bottom-color: #f1f5f9;
  }

  .pp-verify-collapse-chevron {
    flex-shrink: 0;
    color: #15803d;
    transition: transform 0.18s ease;
  }

  .pp-verify-collapse[open] .pp-verify-collapse-chevron {
    transform: rotate(90deg);
  }

  .pp-verify-collapse-icon {
    width: 36px;
    height: 36px;
    flex-shrink: 0;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #15803d;
    background: #ecfdf5;
    border: 1px solid #bbf7d0;
  }

  .pp-verify-collapse-title {
    flex: 1;
    margin: 0;
    font-size: 14px;
    font-weight: 800;
    color: #064e3b;
    letter-spacing: -0.01em;
    line-height: 1.35;
  }

  .pp-verify-collapse-body {
    padding: 4px 18px 18px;
  }

  .pp-verify-collapse-body .pp-verify-sections {
    gap: 16px;
  }

  .pp-verify-collapse-body .pp-verify-section {
    box-shadow: none;
  }

  .pp-verify-collapse-hint {
    margin: 8px 0 16px;
    padding: 12px 16px;
    border-radius: 12px;
    border: 1px solid #bbf7d0;
    background: #f0fdf4;
    font-size: 13px;
    font-weight: 600;
    color: #166534;
    line-height: 1.5;
  }

  @media (max-width: 768px) {
    .pp-verify-row {
      flex-direction: column;
      align-items: flex-start;
      gap: 6px;
    }

    .pp-verify-row-label {
      flex: none;
      width: 100%;
    }
  }
`;

export function CncppVerifyView({ children, className = "" }) {
  return (
    <div className={`pp-verify-view${className ? ` ${className}` : ""}`}>
      <style>{CNC_PP_VERIFY_VIEW_CSS}</style>
      {children}
    </div>
  );
}

export function CncppVerifyRow({ label, value }) {
  const text = String(value ?? "").trim();
  return (
    <div className="pp-verify-row">
      <span className="pp-verify-row-label">{label}</span>
      <span className={`pp-verify-row-value${text ? "" : " pp-verify-row-value--empty"}`}>
        {text || "Non renseigné"}
      </span>
    </div>
  );
}

export function CncppVerifySection({ icon: Icon, title, children }) {
  return (
    <section className="pp-verify-section">
      <div className="pp-verify-section-head">
        <div className="pp-verify-section-icon" aria-hidden>
          <Icon size={18} strokeWidth={2.2} />
        </div>
        <h3 className="pp-verify-section-title">{title}</h3>
      </div>
      <div className="pp-verify-section-body">{children}</div>
    </section>
  );
}

export function CncppVerifyCollapse({ id, icon: Icon, title, defaultOpen = false, hint, children }) {
  return (
    <details className="pp-verify-collapse" id={id} defaultOpen={defaultOpen}>
      <summary className="pp-verify-collapse-summary">
        <ChevronRight size={18} strokeWidth={2.2} className="pp-verify-collapse-chevron" aria-hidden />
        <div className="pp-verify-collapse-icon" aria-hidden>
          <Icon size={18} strokeWidth={2.2} />
        </div>
        <h3 className="pp-verify-collapse-title">{title}</h3>
      </summary>
      <div className="pp-verify-collapse-body">
        {hint ? <p className="pp-verify-collapse-hint">{hint}</p> : null}
        {children}
      </div>
    </details>
  );
}
