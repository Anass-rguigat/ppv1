import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { Plus, Trash2, LayoutGrid, FileText, Activity, Percent } from "lucide-react";
import { normalizeCncppRiskForPersist } from "../../../../../../ims/cncppMatrixAdapters";
import { getRisqueCategorieFieldError } from "./risquesValidation";

/** Catégories alignées sur les templates CMS / portail public. */
const CATEGORIES_RISQUE = [
  { value: "", label: "Sélectionnez une catégorie..." },
  { value: "Politique et gouvernance", label: "Politique et gouvernance" },
  { value: "Macro-économique", label: "Macro-économique" },
  {
    value: "Capacité institutionnelle de mise en œuvre et de durabilité",
    label: "Capacité institutionnelle de mise en œuvre et de durabilité",
  },
  { value: "Conception technique", label: "Conception technique" },
  { value: "Parties prenantes", label: "Parties prenantes" },
  { value: "Gestion budgétaire", label: "Gestion budgétaire" },
  { value: "Environnement et social", label: "Environnement et social" },
  {
    value: "Autres politiques et stratégies politiques ministérielles",
    label: "Autres politiques et stratégies politiques ministérielles",
  },
];

const NIVEAU_ECHELLE = [
  { value: "", label: "Sélectionner..." },
  { value: "Faible", label: "Faible" },
  { value: "Modéré", label: "Modéré" },
  { value: "Substantiel", label: "Substantiel" },
  { value: "Élevé", label: "Élevé" },
];

function emptyRisque(id) {
  return {
    id,
    categorie: "",
    coteImpact: "",
    descriptionPolitique: "",
    probabilite: "",
  };
}

const RisquesStep3 = forwardRef(function RisquesStep3(
  { initialPayloadKey = null, initialPayload = null, readOnly = false },
  ref
) {
  const [risques, setRisques] = useState([emptyRisque(1)]);
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  useEffect(() => {
    if (initialPayload == null) {
      setRisques([emptyRisque(1)]);
      setServerFieldErrors({});
      return;
    }
    const rows = initialPayload.risques;
    if (Array.isArray(rows) && rows.length > 0) {
      setRisques(
        rows.map((row, i) => {
          const categorie = row.categorie || row.title || "";
          // Legacy: Macroéconomique → Macro-économique
          const normalizedCat =
            categorie === "Macroéconomique"
              ? "Macro-économique"
              : categorie === "Autres politiques et fonctionnement ministériel"
                ? "Autres politiques et stratégies politiques ministérielles"
                : categorie === "Budgétaire"
                  ? "Gestion budgétaire"
                  : categorie;
          return {
            ...emptyRisque(row.id ?? Date.now() + i),
            categorie: normalizedCat,
            coteImpact: row.coteImpact || "",
            probabilite: row.probabilite || "",
            descriptionPolitique: row.descriptionPolitique || row.description || "",
            id: row.id ?? Date.now() + i,
          };
        })
      );
    } else {
      setRisques([emptyRisque(1)]);
    }
    setServerFieldErrors({});
  }, [initialPayloadKey]);

  useImperativeHandle(
    ref,
    () => ({
      getPayload: () => ({
        risques: risques.map((r) => normalizeCncppRiskForPersist(r)),
      }),
      setFieldErrors: (errors) => setServerFieldErrors(errors && typeof errors === "object" ? errors : {}),
      clearFieldErrors: () => setServerFieldErrors({}),
    }),
    [risques]
  );

  const addRisque = () => {
    if (readOnly) return;
    setRisques((prev) => [...prev, emptyRisque(Date.now())]);
  };

  const removeRisque = (rid) => {
    if (readOnly) return;
    setRisques((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== rid) : prev));
    setServerFieldErrors((prev) => {
      const next = { ...prev };
      delete next[rid];
      delete next[String(rid)];
      return next;
    });
  };

  const updateRisque = (rid, field, value) => {
    if (readOnly) return;
    setRisques((prev) => prev.map((r) => (r.id === rid ? { ...r, [field]: value } : r)));
    if (field === "categorie") {
      setServerFieldErrors((prev) => {
        const next = { ...prev };
        delete next[rid];
        delete next[String(rid)];
        return next;
      });
    }
  };

  return (
    <div className="r-step3">
      <style>{`
        .r-step3 { font-family: 'Inter', sans-serif; animation: fadeIn 0.4s ease-out; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .r3-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .r3-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 1px solid #e2e8f0;
        }
        .r3-card-title {
          font-size: 16px;
          font-weight: 700;
          color: #00402f;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .r3-card-number {
          background: #eaf4eb;
          color: #15803d;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
        }
        .btn-remove {
          background: #fee2e2;
          color: #dc2626;
          border: none;
          width: 32px;
          height: 32px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
        }
        .btn-remove:hover:not(:disabled) { background: #fca5a5; }
        .btn-remove:disabled { opacity: 0.5; cursor: not-allowed; }
        .r3-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
          align-items: start;
        }
        .r3-full-width { grid-column: 1 / -1; }
        .r3-form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }
        .r3-form-group label {
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .r3-input, .r3-select, .r3-textarea {
          width: 100%;
          box-sizing: border-box;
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
        .r3-input:disabled, .r3-select:disabled, .r3-textarea:disabled {
          background: #f8fafc;
          color: #64748b;
          cursor: not-allowed;
        }
        select.r3-select { cursor: pointer; text-overflow: ellipsis; }
        .r3-select.r3-input-error {
          border-color: #dc2626;
        }
        .r3-select.r3-input-error:focus {
          border-color: #dc2626;
          box-shadow: 0 0 0 3px rgba(220, 38, 38, 0.12);
        }
        .r3-field-error {
          font-size: 12px;
          color: #dc2626;
          line-height: 1.4;
          margin: 0;
        }
        .r3-input:focus, .r3-select:focus, .r3-textarea:focus {
          outline: none;
          border-color: #15803d;
          box-shadow: 0 0 0 3px rgba(21, 128, 61, 0.1);
        }
        .r3-textarea { resize: vertical; min-height: 80px; }
        .btn-add-risque {
          width: 100%;
          background: #f8fafc;
          border: 1px dashed #cbd5e1;
          color: #15803d;
          padding: 16px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
        }
        .btn-add-risque:hover:not(:disabled) {
          background: #f1f5f9;
          border-color: #15803d;
        }
        .btn-add-risque:disabled { opacity: 0.5; cursor: not-allowed; }
        select.r3-select[value="Faible"] { color: #064e3b; background-color: #f0fdf4; font-weight: 600; }
        select.r3-select[value="Modéré"] { color: #854d0e; background-color: #fefce8; font-weight: 600; }
        select.r3-select[value="Substantiel"] { color: #78350f; background-color: #fffbeb; font-weight: 600; }
        select.r3-select[value="Élevé"] { color: #991b1b; background-color: #fef2f2; font-weight: 600; }
        @media (max-width: 640px) {
          .r3-grid { grid-template-columns: minmax(0, 1fr); }
          .r3-full-width { grid-column: span 1; }
        }
      `}</style>

      {risques.map((risque, index) => {
        const categorieError = getRisqueCategorieFieldError(serverFieldErrors, risque, index);
        return (
        <div className="r3-card" key={risque.id}>
          <div className="r3-card-header">
            <div className="r3-card-title">
              <div className="r3-card-number">{index + 1}</div>
              Risque identifié
            </div>
            <button
              type="button"
              className="btn-remove"
              disabled={readOnly || risques.length === 1}
              onClick={() => removeRisque(risque.id)}
            >
              <Trash2 size={16} />
            </button>
          </div>

          <div className="r3-grid">
            <div className="r3-form-group r3-full-width">
              <label htmlFor={`r-cat-${risque.id}`}>
                <LayoutGrid size={16} color="#64748b" aria-hidden /> Catégorie du risque
              </label>
              <select
                id={`r-cat-${risque.id}`}
                className={`r3-select${categorieError ? " r3-input-error" : ""}`}
                disabled={readOnly}
                value={risque.categorie}
                aria-invalid={categorieError ? "true" : undefined}
                aria-describedby={categorieError ? `r-cat-error-${risque.id}` : undefined}
                onChange={(e) => updateRisque(risque.id, "categorie", e.target.value)}
              >
                {CATEGORIES_RISQUE.map(({ value, label }) => (
                  <option key={value || "placeholder"} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              {categorieError ? (
                <p id={`r-cat-error-${risque.id}`} className="r3-field-error" role="alert">
                  {categorieError}
                </p>
              ) : null}
            </div>

            <div className="r3-form-group">
              <label htmlFor={`r-impact-${risque.id}`}>
                <Activity size={16} color="#64748b" aria-hidden /> Cote d&apos;impact du risque
              </label>
              <select
                id={`r-impact-${risque.id}`}
                className="r3-select"
                disabled={readOnly}
                value={risque.coteImpact}
                onChange={(e) => updateRisque(risque.id, "coteImpact", e.target.value)}
              >
                {NIVEAU_ECHELLE.map(({ value, label }) => (
                  <option key={`impact-${risque.id}-${value || "ph"}`} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="r3-form-group">
              <label htmlFor={`r-prob-${risque.id}`}>
                <Percent size={16} color="#64748b" aria-hidden /> Probabilité de survenance du risque
              </label>
              <select
                id={`r-prob-${risque.id}`}
                className="r3-select"
                disabled={readOnly}
                value={risque.probabilite}
                onChange={(e) => updateRisque(risque.id, "probabilite", e.target.value)}
              >
                {NIVEAU_ECHELLE.map(({ value, label }) => (
                  <option key={`prob-${risque.id}-${value || "ph"}`} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="r3-form-group r3-full-width">
              <label htmlFor={`r-desc-${risque.id}`}>
                <FileText size={16} color="#64748b" aria-hidden /> Description du risque dans le cadre de la politique
              </label>
              <textarea
                id={`r-desc-${risque.id}`}
                className="r3-textarea"
                rows={5}
                disabled={readOnly}
                value={risque.descriptionPolitique}
                onChange={(e) => updateRisque(risque.id, "descriptionPolitique", e.target.value)}
              />
            </div>
          </div>
        </div>
        );
      })}

      <button type="button" className="btn-add-risque" disabled={readOnly} onClick={addRisque}>
        <Plus size={18} />
        Ajouter un autre risque
      </button>
    </div>
  );
});

export default RisquesStep3;
