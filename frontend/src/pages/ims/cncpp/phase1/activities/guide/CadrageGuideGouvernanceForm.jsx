import React from "react";

function OuiNonSelect({ id, label, value, onChange, disabled }) {
  return (
    <div className="vcs3-field-group">
      <label className="vcs3-label" htmlFor={id}>
        {label}
      </label>
      <select id={id} className="vcs3-input" value={value ?? ""} onChange={(e) => onChange(e.target.value)} disabled={disabled}>
        <option value="">Sélectionner…</option>
        <option value="Oui">Oui</option>
        <option value="Non">Non</option>
      </select>
    </div>
  );
}

export default function CadrageGuideGouvernanceForm({ value, onChange, readOnly = false }) {
  const note = value ?? {};
  const setField = (key, v) => {
    if (readOnly) return;
    onChange?.({ ...note, [key]: v });
  };

  return (
    <div className="cg-gouvernance-root">
      <style>{`
        .cg-gouvernance-root .vcs3-section {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 28px;
          margin-bottom: 28px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }
        .cg-gouvernance-root .vcs3-section-title {
          font-size: 16px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 20px;
          padding-bottom: 12px;
          border-bottom: 2px solid #f1f5f9;
        }
        .cg-gouvernance-root .vcs3-field-group { margin-bottom: 20px; }
        .cg-gouvernance-root .vcs3-field-group:last-child { margin-bottom: 0; }
        .cg-gouvernance-root .vcs3-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 8px;
          line-height: 1.45;
        }
        .cg-gouvernance-root .vcs3-textarea,
        .cg-gouvernance-root .vcs3-input {
          box-sizing: border-box;
          width: 100%;
          padding: 10px 14px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-size: 14px;
          color: #1e293b;
          font-family: inherit;
          line-height: 1.55;
        }
        .cg-gouvernance-root .vcs3-textarea {
          min-height: 120px;
          resize: vertical;
        }
        .cg-gouvernance-root .vcs3-textarea:focus,
        .cg-gouvernance-root .vcs3-input:focus {
          outline: none;
          border-color: #16a34a;
          box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1);
        }
        .cg-gouvernance-root .vcs3-textarea:disabled,
        .cg-gouvernance-root .vcs3-input:disabled {
          background: #f8fafc;
          color: #64748b;
        }
      `}</style>

      <section id="sec-gouvernance" className="vcs3-section">
        <h2 className="vcs3-section-title">Mise en œuvre et gouvernance</h2>
        <div className="vcs3-field-group">
          <label className="vcs3-label" htmlFor="cg-gov-pilot">
            Quelle entité assurera le pilotage de la note de politique publique ?
          </label>
          <textarea
            id="cg-gov-pilot"
            className="vcs3-textarea"
            disabled={readOnly}
            value={note.pilotage ?? ""}
            onChange={(e) => setField("pilotage", e.target.value)}
          />
        </div>
        <OuiNonSelect
          id="cg-gov-coord"
          label="Un mécanisme de coordination est-il envisagé pour élaborer cette note de politique publique ?"
          value={note.coordination}
          onChange={(v) => setField("coordination", v)}
          disabled={readOnly}
        />
        <div className="vcs3-field-group">
          <label className="vcs3-label" htmlFor="cg-gov-acteurs">
            Quels autres acteurs ou départements devront être associés ?
          </label>
          <textarea
            id="cg-gov-acteurs"
            className="vcs3-textarea"
            disabled={readOnly}
            value={note.acteursAssocies ?? ""}
            onChange={(e) => setField("acteursAssocies", e.target.value)}
          />
        </div>
        <OuiNonSelect
          id="cg-gov-budget"
          label="Un budget prévisionnel est-il envisagé ?"
          value={note.budgetPrevisionnel}
          onChange={(v) => setField("budgetPrevisionnel", v)}
          disabled={readOnly}
        />
      </section>
    </div>
  );
}

