import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { Plus, Trash2, Users, FileText, Star, MessageSquare, Tag } from "lucide-react";
import { normalizeCncppPartyForPersist } from "../../../../../../ims/cncppMatrixAdapters";

const CATEGORIES_PARTIE_PRENANTE = [
  { value: "", label: "Sélectionnez une catégorie..." },
  { value: "Départements ministériels", label: "Départements ministériels" },
  { value: "Etablissements et entreprises publiques", label: "Etablissements et entreprises publiques" },
  { value: "Entités non publiques", label: "Entités non publiques" },
];

function emptyPartie(id) {
  return {
    id,
    nom: "",
    categorie: "",
    contributions: "",
    criticite: "",
    implication: "",
  };
}

const PartiesPrenantesStep3 = forwardRef(function PartiesPrenantesStep3(
  { initialPayloadKey = null, initialPayload = null, readOnly = false },
  ref
) {
  const [parties, setParties] = useState([emptyPartie(1)]);

  useEffect(() => {
    if (initialPayload == null) {
      setParties([emptyPartie(1)]);
      return;
    }
    const rows = initialPayload.parties;
    if (Array.isArray(rows) && rows.length > 0) {
      setParties(
        rows.map((row, i) => ({
          ...emptyPartie(row.id ?? Date.now() + i),
          nom: row.nom || row.actorCode || "",
          categorie: row.categorie || "",
          contributions: row.contributions || row.description || "",
          criticite: row.criticite || "",
          implication: row.implication || "",
          id: row.id ?? Date.now() + i,
        }))
      );
    } else {
      setParties([emptyPartie(1)]);
    }
  }, [initialPayloadKey]);

  useImperativeHandle(
    ref,
    () => ({
      getPayload: () => ({
        parties: parties.map((p) => normalizeCncppPartyForPersist(p)),
      }),
    }),
    [parties]
  );

  const addPartie = () => {
    if (readOnly) return;
    setParties((prev) => [...prev, emptyPartie(Date.now())]);
  };

  const removePartie = (pid) => {
    if (readOnly) return;
    setParties((prev) => (prev.length > 1 ? prev.filter((p) => p.id !== pid) : prev));
  };

  const updatePartie = (pid, field, value) => {
    if (readOnly) return;
    setParties((prev) => prev.map((p) => (p.id === pid ? { ...p, [field]: value } : p)));
  };

  return (
    <div className="pp-step3">
      <style>{`
        .pp-step3 { font-family: 'Inter', sans-serif; animation: fadeIn 0.4s ease-out; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .pp3-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .pp3-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 1px solid #e2e8f0;
        }
        .pp3-card-title {
          font-size: 16px;
          font-weight: 700;
          color: #00402f;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .pp3-card-number {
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
        .pp3-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
          align-items: start;
        }
        .pp3-full-width { grid-column: 1 / -1; }
        .pp3-form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }
        .pp3-form-group label {
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .pp3-input, .pp3-select, .pp3-textarea {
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
        .pp3-input:disabled, .pp3-select:disabled, .pp3-textarea:disabled {
          background: #f8fafc;
          color: #64748b;
          cursor: not-allowed;
        }
        select.pp3-select { cursor: pointer; text-overflow: ellipsis; }
        .pp3-input:focus, .pp3-select:focus, .pp3-textarea:focus {
          outline: none;
          border-color: #15803d;
          box-shadow: 0 0 0 3px rgba(21, 128, 61, 0.1);
        }
        .pp3-textarea { resize: vertical; min-height: 80px; }
        .btn-add-partie {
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
        .btn-add-partie:hover:not(:disabled) {
          background: #f1f5f9;
          border-color: #15803d;
        }
        .btn-add-partie:disabled { opacity: 0.5; cursor: not-allowed; }
        @media (max-width: 640px) {
          .pp3-grid { grid-template-columns: minmax(0, 1fr); }
          .pp3-full-width { grid-column: span 1; }
        }
      `}</style>

      {parties.map((partie, index) => (
        <div className="pp3-card" key={partie.id}>
          <div className="pp3-card-header">
            <div className="pp3-card-title">
              <div className="pp3-card-number">{index + 1}</div>
              Partie prenante
            </div>
            <button
              type="button"
              className="btn-remove"
              disabled={readOnly || parties.length === 1}
              onClick={() => removePartie(partie.id)}
              title="Supprimer"
            >
              <Trash2 size={16} />
            </button>
          </div>

          <div className="pp3-grid">
            <div className="pp3-form-group">
              <label htmlFor={`pp-nom-${partie.id}`}>
                <Users size={16} color="#64748b" aria-hidden /> Nom de la partie prenante
              </label>
              <input
                id={`pp-nom-${partie.id}`}
                type="text"
                className="pp3-input"
                disabled={readOnly}
                value={partie.nom}
                onChange={(e) => updatePartie(partie.id, "nom", e.target.value)}
              />
            </div>

            <div className="pp3-form-group">
              <label htmlFor={`pp-cat-${partie.id}`}>
                <Tag size={16} color="#64748b" aria-hidden /> Catégorie de la partie prenante
              </label>
              <select
                id={`pp-cat-${partie.id}`}
                className="pp3-select"
                disabled={readOnly}
                value={partie.categorie}
                onChange={(e) => updatePartie(partie.id, "categorie", e.target.value)}
              >
                {CATEGORIES_PARTIE_PRENANTE.map(({ value, label }) => (
                  <option key={value || "placeholder"} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="pp3-form-group pp3-full-width">
              <label htmlFor={`pp-contrib-${partie.id}`}>
                <FileText size={16} color="#64748b" aria-hidden /> Contributions potentiels à la politique
              </label>
              <textarea
                id={`pp-contrib-${partie.id}`}
                className="pp3-textarea"
                rows={5}
                disabled={readOnly}
                value={partie.contributions}
                onChange={(e) => updatePartie(partie.id, "contributions", e.target.value)}
              />
            </div>

            <div className="pp3-form-group">
              <label htmlFor={`pp-crit-${partie.id}`}>
                <Star size={16} color="#64748b" aria-hidden /> Niveau de criticité dans le succès de la politique
              </label>
              <select
                id={`pp-crit-${partie.id}`}
                className="pp3-select"
                disabled={readOnly}
                value={partie.criticite}
                onChange={(e) => updatePartie(partie.id, "criticite", e.target.value)}
              >
                <option value="">Sélectionner le niveau...</option>
                <option value="Faible">Faible</option>
                <option value="Moyenne">Moyenne</option>
                <option value="Forte">Forte</option>
              </select>
            </div>

            <div className="pp3-form-group">
              <label htmlFor={`pp-impl-${partie.id}`}>
                <MessageSquare size={16} color="#64748b" aria-hidden /> Niveau d&apos;implication
              </label>
              <select
                id={`pp-impl-${partie.id}`}
                className="pp3-select"
                disabled={readOnly}
                value={partie.implication}
                onChange={(e) => updatePartie(partie.id, "implication", e.target.value)}
              >
                <option value="">Sélectionner le niveau...</option>
                <option value="Informer">Informer</option>
                <option value="Consulter">Consulter</option>
                <option value="Concerter">Concerter</option>
                <option value="Cocréer">Cocréer</option>
              </select>
            </div>
          </div>
        </div>
      ))}

      <button type="button" className="btn-add-partie" disabled={readOnly} onClick={addPartie}>
        <Plus size={18} />
        Ajouter une autre partie prenante
      </button>
    </div>
  );
});

export default PartiesPrenantesStep3;
