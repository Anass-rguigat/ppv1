import React from "react";

export default function CadrageGuideChampApplicationForm({ value, onChange, readOnly = false }) {
  const note = value ?? {};
  const setField = (key, v) => {
    if (readOnly) return;
    onChange?.({ ...note, [key]: v });
  };

  return (
    <div className="cg-champ-root">
      <style>{`
        .cg-champ-root .vcs3-section {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 28px;
          margin-bottom: 28px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }
        .cg-champ-root .vcs3-section-title {
          font-size: 16px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 20px;
          padding-bottom: 12px;
          border-bottom: 2px solid #f1f5f9;
        }
        .cg-champ-root .vcs3-field-group { margin-bottom: 20px; }
        .cg-champ-root .vcs3-field-group:last-child { margin-bottom: 0; }
        .cg-champ-root .vcs3-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 8px;
          line-height: 1.45;
        }
        .cg-champ-root .vcs3-textarea {
          box-sizing: border-box;
          width: 100%;
          min-height: 120px;
          padding: 10px 14px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-size: 14px;
          color: #1e293b;
          font-family: inherit;
          resize: vertical;
          line-height: 1.55;
        }
        .cg-champ-root .vcs3-textarea:focus {
          outline: none;
          border-color: #16a34a;
          box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1);
        }
        .cg-champ-root .vcs3-textarea:disabled {
          background: #f8fafc;
          color: #64748b;
        }
      `}</style>

      <section id="sec-champ" className="vcs3-section">
        <h2 className="vcs3-section-title">Champ d&apos;application</h2>
        <div className="vcs3-field-group">
          <label className="vcs3-label" htmlFor="cg-champ-1">
            Quel est le champ d&apos;application de la politique publique ?
          </label>
          <textarea
            id="cg-champ-1"
            className="vcs3-textarea"
            disabled={readOnly}
            value={note.champApplication ?? ""}
            onChange={(e) => setField("champApplication", e.target.value)}
          />
        </div>
        <div className="vcs3-field-group">
          <label className="vcs3-label" htmlFor="cg-champ-2">
            Quels secteurs, territoires ou populations sont concernés ?
          </label>
          <textarea
            id="cg-champ-2"
            className="vcs3-textarea"
            disabled={readOnly}
            value={note.champSecteursTerritoiresPopulations ?? ""}
            onChange={(e) => setField("champSecteursTerritoiresPopulations", e.target.value)}
          />
        </div>
        <div className="vcs3-field-group">
          <label className="vcs3-label" htmlFor="cg-champ-excl">
            Quels éléments sont exclus du périmètre ?
          </label>
          <textarea
            id="cg-champ-excl"
            className="vcs3-textarea"
            disabled={readOnly}
            value={note.champElementsExclus ?? ""}
            onChange={(e) => setField("champElementsExclus", e.target.value)}
          />
        </div>
      </section>
    </div>
  );
}
