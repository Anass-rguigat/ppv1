import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { emptyProblematiquesContenu } from "../policyMetaConstants";

function OuiNonSelect({ id, label, value, onChange, disabled }) {
  return (
    <>
      <label className="prob-form-label" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className="prob-form-control"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      >
        <option value="">Sélectionner…</option>
        <option value="Oui">Oui</option>
        <option value="Non">Non</option>
      </select>
    </>
  );
}

const ProblematiquesFormStep = forwardRef(function ProblematiquesFormStep(
  { readOnly = false, initialContenu = null, initialDataKey = "standalone" },
  ref
) {
  const [contenu, setContenu] = useState(() => ({
    ...emptyProblematiquesContenu(),
    ...(initialContenu && typeof initialContenu === "object" ? initialContenu : {}),
  }));

  useEffect(() => {
    if (initialContenu && typeof initialContenu === "object") {
      setContenu({ ...emptyProblematiquesContenu(), ...initialContenu });
    } else {
      setContenu(emptyProblematiquesContenu());
    }
  }, [initialDataKey]);

  const setField = (key, value) => setContenu((prev) => ({ ...prev, [key]: value }));

  useImperativeHandle(ref, () => ({
    getPayload: () => ({
      contenu: { ...emptyProblematiquesContenu(), ...contenu },
    }),
  }));

  return (
    <div className="prob-form-root">
      <style>{`
        .prob-form-root {
          font-family: 'Inter', system-ui, sans-serif;
          width: 100%;
        }
        .prob-form-block {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 28px;
          margin-bottom: 28px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }
        .prob-form-block-title {
          font-size: 16px;
          font-weight: 700;
          color: #00402f;
          margin: 0 0 20px;
          padding-bottom: 12px;
          border-bottom: 2px solid #f1f5f9;
        }
        .prob-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 20px;
        }
        .prob-form-group {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 0;
        }
        .prob-form-group-full {
          grid-column: 1 / -1;
        }
        .prob-form-label {
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
          line-height: 1.45;
        }
        .prob-form-control,
        .prob-form-textarea {
          box-sizing: border-box;
          width: 100%;
          padding: 10px 14px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          font-size: 14px;
          color: #1e293b;
          font-family: inherit;
        }
        .prob-form-control:focus,
        .prob-form-textarea:focus {
          outline: none;
          border-color: #16a34a;
          box-shadow: 0 0 0 3px rgba(22, 163, 74, 0.1);
        }
        .prob-form-textarea {
          min-height: 120px;
          resize: vertical;
          line-height: 1.55;
        }
        select.prob-form-control {
          background: #fff;
          cursor: pointer;
        }
        .prob-form-control:disabled,
        .prob-form-textarea:disabled {
          background: #f8fafc;
          color: #64748b;
        }
        @media (max-width: 720px) {
          .prob-form-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div id="prob-sec-enonce" className="prob-form-block">
        <h2 className="prob-form-block-title">Énoncé de l&apos;enjeu</h2>
        <div className="prob-form-group" style={{ marginBottom: 20 }}>
          <label className="prob-form-label" htmlFor="prob-enonce-1">
            Quel est le problème, la situation ou l&apos;évolution nécessitant la formulation d&apos;une politique publique ?
          </label>
          <textarea
            id="prob-enonce-1"
            className="prob-form-textarea"
            disabled={readOnly}
            value={contenu.enonceProbleme}
            onChange={(e) => setField("enonceProbleme", e.target.value)}
            rows={5}
          />
        </div>
        <div className="prob-form-group" style={{ marginBottom: 20 }}>
          <label className="prob-form-label" htmlFor="prob-enonce-2">
            Quels éléments justifient la nécessité d&apos;une intervention publique ?
          </label>
          <textarea
            id="prob-enonce-2"
            className="prob-form-textarea"
            disabled={readOnly}
            value={contenu.enonceJustification}
            onChange={(e) => setField("enonceJustification", e.target.value)}
            rows={5}
          />
        </div>
        <div className="prob-form-group">
          <label className="prob-form-label" htmlFor="prob-enonce-3">
            Quelles sont les principales causes du problème ?
          </label>
          <textarea
            id="prob-enonce-3"
            className="prob-form-textarea"
            disabled={readOnly}
            value={contenu.enonceCauses}
            onChange={(e) => setField("enonceCauses", e.target.value)}
            rows={5}
          />
        </div>
      </div>

      <div id="prob-sec-interventions" className="prob-form-block">
        <h2 className="prob-form-block-title">Interventions passées</h2>
        <div className="prob-form-group" style={{ marginBottom: 20 }}>
          <OuiNonSelect
            id="prob-int-deja"
            label="Des interventions ou politiques ont-elles déjà été engagées sur ce sujet ?"
            value={contenu.interventionsDeja}
            onChange={(v) => {
              setField("interventionsDeja", v);
              if (v !== "Oui") setField("interventionsLesquelles", "");
            }}
            disabled={readOnly}
          />
        </div>
        {contenu.interventionsDeja === "Oui" && (
          <div className="prob-form-group" style={{ marginBottom: 20 }}>
            <label className="prob-form-label" htmlFor="prob-int-lesq">
              Si oui, lesquelles ?
            </label>
            <textarea
              id="prob-int-lesq"
              className="prob-form-textarea"
              disabled={readOnly}
              value={contenu.interventionsLesquelles}
              onChange={(e) => setField("interventionsLesquelles", e.target.value)}
              rows={5}
            />
          </div>
        )}
        <div className="prob-form-group">
          <label className="prob-form-label" htmlFor="prob-int-insuf">
            Pourquoi ces interventions sont-elles jugées insuffisantes ?
          </label>
          <textarea
            id="prob-int-insuf"
            className="prob-form-textarea"
            disabled={readOnly}
            value={contenu.interventionsInsuffisances}
            onChange={(e) => setField("interventionsInsuffisances", e.target.value)}
            rows={5}
          />
        </div>
      </div>

      <div id="prob-sec-consequences" className="prob-form-block">
        <h2 className="prob-form-block-title">Conséquences de l&apos;inaction</h2>
        <div className="prob-form-group" style={{ marginBottom: 20 }}>
          <label className="prob-form-label" htmlFor="prob-cons-1">
            Quels impacts pourraient résulter de l&apos;absence d&apos;intervention ?
          </label>
          <textarea
            id="prob-cons-1"
            className="prob-form-textarea"
            disabled={readOnly}
            value={contenu.consequencesImpacts}
            onChange={(e) => setField("consequencesImpacts", e.target.value)}
            rows={5}
          />
        </div>
        <div className="prob-form-group" style={{ marginBottom: 20 }}>
          <label className="prob-form-label" htmlFor="prob-cons-2">
            Pourquoi est-il important d&apos;agir ?
          </label>
          <textarea
            id="prob-cons-2"
            className="prob-form-textarea"
            disabled={readOnly}
            value={contenu.consequencesImportanceAgir}
            onChange={(e) => setField("consequencesImportanceAgir", e.target.value)}
            rows={5}
          />
        </div>
        <div className="prob-form-group">
          <label className="prob-form-label" htmlFor="prob-cons-urg">
            Quel est le degré d&apos;urgence ?
          </label>
          <textarea
            id="prob-cons-urg"
            className="prob-form-textarea"
            disabled={readOnly}
            value={contenu.consequencesUrgence}
            onChange={(e) => setField("consequencesUrgence", e.target.value)}
            rows={5}
          />
        </div>
      </div>

      <div id="prob-sec-objectifs" className="prob-form-block">
        <h2 className="prob-form-block-title">Objectifs principaux</h2>
        <div className="prob-form-group" style={{ marginBottom: 20 }}>
          <label className="prob-form-label" htmlFor="prob-obj-1">
            Quel est l&apos;objectif principal de la politique publique ?
          </label>
          <textarea
            id="prob-obj-1"
            className="prob-form-textarea"
            disabled={readOnly}
            value={contenu.objectifPrincipalPolitique}
            onChange={(e) => setField("objectifPrincipalPolitique", e.target.value)}
            rows={5}
          />
        </div>
        <div className="prob-form-group" style={{ marginBottom: 20 }}>
          <label className="prob-form-label" htmlFor="prob-obj-spec">
            Quels sont les principaux objectifs spécifiques ?
          </label>
          <textarea
            id="prob-obj-spec"
            className="prob-form-textarea"
            disabled={readOnly}
            value={contenu.objectifsSpecifiques}
            onChange={(e) => setField("objectifsSpecifiques", e.target.value)}
            rows={5}
          />
        </div>
        <div className="prob-form-group">
          <label className="prob-form-label" htmlFor="prob-obj-res">
            Quels résultats sont attendus ?
          </label>
          <textarea
            id="prob-obj-res"
            className="prob-form-textarea"
            disabled={readOnly}
            value={contenu.resultatsAttendus}
            onChange={(e) => setField("resultatsAttendus", e.target.value)}
            rows={5}
          />
        </div>
      </div>
    </div>
  );
});

export default ProblematiquesFormStep;
