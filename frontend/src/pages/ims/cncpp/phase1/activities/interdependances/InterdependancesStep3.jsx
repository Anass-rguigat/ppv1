import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { Plus, Trash2, Building2, Link2, FileText } from "lucide-react";
import { MINISTERES_MAROC } from "../policyMetaConstants";
import { cncppNatureLienToLinkType } from "../../../../../../ims/cncppMatrixAdapters";

/** Mêmes types que le CMS Observatoire / portail public. */
const LINK_TYPE_OPTIONS = [
  { value: "", label: "Sélectionner la nature du lien..." },
  { value: "synergie", label: "Synergie" },
  { value: "complementarite", label: "Complémentarité" },
  { value: "neutralite", label: "Neutralité" },
  { value: "chevauchement", label: "Chevauchement" },
];

function emptyEntry(id) {
  return {
    id,
    label: "",
    department: "",
    linkType: "",
    description: "",
  };
}

/** Charge une ligne CMS ou legacy CNCPP → attributs portail. */
function normalizeLoadedEntry(row, i) {
  const base = emptyEntry(row?.id ?? Date.now() + i);
  const label = String(row?.label ?? row?.nomPolitiqueExistante ?? "").trim();
  const department = String(row?.department ?? row?.departementMinisteriel ?? "").trim();
  const rawLink = String(row?.linkType ?? row?.link_type ?? row?.natureLien ?? "").trim();
  let linkType = "";
  if (rawLink) {
    if (["synergie", "complementarite", "neutralite", "chevauchement"].includes(rawLink)) {
      linkType = rawLink;
    } else {
      linkType = cncppNatureLienToLinkType(rawLink);
    }
  }
  const description = String(
    row?.description ?? row?.descriptionInterdependance ?? row?.descriptionLien ?? ""
  ).trim();
  return {
    ...base,
    id: row?.id ?? base.id,
    label,
    department,
    linkType,
    description,
  };
}

const InterdependancesStep3 = forwardRef(function InterdependancesStep3(
  { initialPayloadKey = null, initialPayload = null, readOnly = false },
  ref
) {
  const [entries, setEntries] = useState([emptyEntry(1)]);

  useEffect(() => {
    if (initialPayload == null) {
      setEntries([emptyEntry(1)]);
      return;
    }
    const ent = initialPayload.entries;
    if (Array.isArray(ent) && ent.length > 0) {
      setEntries(ent.map((row, i) => normalizeLoadedEntry(row, i)));
    } else {
      setEntries([emptyEntry(1)]);
    }
  }, [initialPayloadKey]);

  useImperativeHandle(
    ref,
    () => ({
      getPayload: () => ({
        entries: entries.map((e) => ({
          id: e.id,
          label: String(e.label || "").trim(),
          department: String(e.department || "").trim(),
          linkType: String(e.linkType || "").trim(),
          description: String(e.description || "").trim(),
        })),
      }),
    }),
    [entries]
  );

  const updateEntry = (id, field, value) => {
    if (readOnly) return;
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, [field]: value } : e)));
  };

  const addEntry = () => {
    if (readOnly) return;
    setEntries((prev) => [...prev, emptyEntry(Date.now())]);
  };

  const removeEntry = (id) => {
    if (readOnly) return;
    setEntries((prev) => (prev.length > 1 ? prev.filter((e) => e.id !== id) : prev));
  };

  return (
    <div className="pp-step3 id-step3">
      <style>{`
        .id-step3.pp-step3 {
          font-family: 'Inter', sans-serif;
          animation: idFadeIn 0.4s ease-out;
          max-width: 960px;
          margin: 0 auto;
          width: 100%;
          box-sizing: border-box;
          padding: 0 12px;
          min-width: 0;
        }
        .id-step3.pp-step3 *,
        .id-step3.pp-step3 *::before,
        .id-step3.pp-step3 *::after {
          box-sizing: border-box;
        }
        @keyframes idFadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .id-step3 .pp3-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          width: 100%;
          max-width: 100%;
          min-width: 0;
          overflow: hidden;
        }
        .id-step3 .pp3-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 1px solid #e2e8f0;
        }
        .id-step3 .pp3-card-title {
          font-size: 16px;
          font-weight: 700;
          color: #00402f;
          margin: 0;
          min-width: 0;
        }
        .id-step3 .pp3-remove-btn {
          flex-shrink: 0;
          background: #fee2e2;
          border: none;
          color: #dc2626;
          width: 32px;
          height: 32px;
          border-radius: 6px;
          padding: 0;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        .id-step3 .pp3-remove-btn:hover:not(:disabled) { background: #fca5a5; }
        .id-step3 .pp3-remove-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .id-step3 .pp3-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
          align-items: start;
          width: 100%;
          min-width: 0;
        }
        .id-step3 .pp3-full-width { grid-column: 1 / -1; min-width: 0; }
        .id-step3 .pp3-form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
          max-width: 100%;
        }
        .id-step3 .pp3-form-group label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
        }
        .id-step3 .pp3-input,
        .id-step3 .pp3-select,
        .id-step3 .pp3-textarea {
          display: block;
          width: 100%;
          max-width: 100%;
          min-width: 0;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 13px;
          color: #0f172a;
          background: #ffffff;
          font-family: 'Inter', sans-serif;
        }
        .id-step3 .pp3-input:disabled,
        .id-step3 .pp3-select:disabled,
        .id-step3 .pp3-textarea:disabled {
          background: #f8fafc;
          color: #64748b;
          cursor: not-allowed;
        }
        .id-step3 select.pp3-select {
          cursor: pointer;
          text-overflow: ellipsis;
        }
        .id-step3 .pp3-input:focus,
        .id-step3 .pp3-select:focus,
        .id-step3 .pp3-textarea:focus {
          outline: none;
          border-color: #15803d;
          box-shadow: 0 0 0 3px rgba(21, 128, 61, 0.1);
        }
        .id-step3 .pp3-textarea {
          resize: vertical;
          min-height: 100px;
        }
        .id-step3 .btn-add-partie {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          background: #f8fafc;
          color: #15803d;
          border: 1px dashed #cbd5e1;
          border-radius: 12px;
          padding: 16px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
        }
        .id-step3 .btn-add-partie:hover:not(:disabled) {
          background: #f1f5f9;
          border-color: #15803d;
        }
        .id-step3 .btn-add-partie:disabled { opacity: 0.5; cursor: not-allowed; }
        @media (max-width: 640px) {
          .id-step3 .pp3-grid { grid-template-columns: minmax(0, 1fr); }
          .id-step3 .pp3-full-width { grid-column: span 1; }
        }
      `}</style>

      {entries.map((entry, index) => (
        <div key={entry.id} className="pp3-card">
          <div className="pp3-card-header">
            <h3 className="pp3-card-title">Interdépendance {index + 1}</h3>
            <button
              type="button"
              className="pp3-remove-btn"
              disabled={readOnly || entries.length <= 1}
              onClick={() => removeEntry(entry.id)}
              aria-label={`Supprimer l'interdépendance ${index + 1}`}
            >
              <Trash2 size={16} />
            </button>
          </div>

          <div className="pp3-grid">
            <div className="pp3-form-group pp3-full-width">
              <label htmlFor={`int-label-${entry.id}`}>
                <FileText size={16} color="#64748b" aria-hidden /> Politique sectorielle
              </label>
              <input
                id={`int-label-${entry.id}`}
                type="text"
                className="pp3-input"
                disabled={readOnly}
                value={entry.label}
                onChange={(e) => updateEntry(entry.id, "label", e.target.value)}
                placeholder="Nom de la politique sectorielle liée..."
              />
            </div>

            <div className="pp3-form-group">
              <label htmlFor={`int-dept-${entry.id}`}>
                <Building2 size={16} color="#64748b" aria-hidden /> Département ministériel
              </label>
              <select
                id={`int-dept-${entry.id}`}
                className="pp3-select"
                disabled={readOnly}
                value={entry.department}
                onChange={(e) => updateEntry(entry.id, "department", e.target.value)}
              >
                <option value="">Sélectionner un ministère...</option>
                {MINISTERES_MAROC.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="pp3-form-group">
              <label htmlFor={`int-link-${entry.id}`}>
                <Link2 size={16} color="#64748b" aria-hidden /> Nature du lien
              </label>
              <select
                id={`int-link-${entry.id}`}
                className="pp3-select"
                disabled={readOnly}
                value={entry.linkType}
                onChange={(e) => updateEntry(entry.id, "linkType", e.target.value)}
              >
                {LINK_TYPE_OPTIONS.map(({ value, label }) => (
                  <option key={`${entry.id}-lt-${value || "ph"}`} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pp3-form-group pp3-full-width">
              <label htmlFor={`int-desc-${entry.id}`}>
                <FileText size={16} color="#64748b" aria-hidden /> Description (portail public)
              </label>
              <textarea
                id={`int-desc-${entry.id}`}
                className="pp3-textarea"
                rows={5}
                disabled={readOnly}
                value={entry.description}
                onChange={(e) => updateEntry(entry.id, "description", e.target.value)}
                placeholder="Décrivez la nature de l'interdépendance telle qu'affichée sur le portail..."
              />
            </div>
          </div>
        </div>
      ))}

      <button type="button" className="btn-add-partie" disabled={readOnly} onClick={addEntry}>
        <Plus size={20} aria-hidden /> Ajouter une autre interdépendance
      </button>
    </div>
  );
});

export default InterdependancesStep3;
