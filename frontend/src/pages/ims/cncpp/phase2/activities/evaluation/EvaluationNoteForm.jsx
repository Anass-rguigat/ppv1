import React, { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { FileText, HelpCircle } from "lucide-react";
import { sanitizeEvaluationNoteContenu } from "./evaluationElaborationBridge";
import {
  EVALUATION_NOTE_CONDITIONAL_CLEAR,
  EVALUATION_NOTE_SECTIONS,
  emptyEvaluationNoteContenu,
} from "./evaluationStep4Data";

const EVN_STEP3_FORM_STYLES = `
  .evn-step3.pp-step3 { font-family: 'Inter', sans-serif; animation: evnFadeIn 0.4s ease-out; max-width: 960px; margin: 0 auto; width: 100%; }
  @keyframes evnFadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .evn-step3 .pp3-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 24px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }
  .evn-step3 .pp3-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid #e2e8f0;
  }
  .evn-step3 .pp3-card-title {
    font-size: 16px;
    font-weight: 700;
    color: #00402f;
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .evn-step3 .pp3-card-number {
    background: #eaf4eb;
    color: #15803d;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    flex-shrink: 0;
  }
  .evn-step3 .pp3-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 24px;
    align-items: start;
  }
  .evn-step3 .pp3-full-width { grid-column: 1 / -1; }
  .evn-step3 .pp3-form-group {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
  }
  .evn-step3 .pp3-form-group label {
    font-size: 13px;
    font-weight: 600;
    color: #1e293b;
    display: flex;
    align-items: flex-start;
    gap: 8px;
    line-height: 1.45;
  }
  .evn-step3 .pp3-input, .evn-step3 .pp3-select, .evn-step3 .pp3-textarea {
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
  .evn-step3 .pp3-input:disabled, .evn-step3 .pp3-select:disabled, .evn-step3 .pp3-textarea:disabled {
    background: #f8fafc;
    color: #64748b;
    cursor: not-allowed;
  }
  .evn-step3 select.pp3-select { cursor: pointer; text-overflow: ellipsis; }
  .evn-step3 .pp3-input:focus, .evn-step3 .pp3-select:focus, .evn-step3 .pp3-textarea:focus {
    outline: none;
    border-color: #15803d;
    box-shadow: 0 0 0 3px rgba(21, 128, 61, 0.1);
  }
  .evn-step3 .pp3-textarea { resize: vertical; min-height: 100px; line-height: 1.55; }
  .evn-step3 .pp3-select-narrow { max-width: 280px; }
  @media (max-width: 640px) {
    .evn-step3 .pp3-grid { grid-template-columns: minmax(0, 1fr); }
    .evn-step3 .pp3-full-width { grid-column: span 1; }
    .evn-step3 .pp3-select-narrow { max-width: 100%; }
  }
`;

function isFieldVisible(field, contenu) {
  if (!field.showIf) return true;
  return contenu[field.showIf.key] === field.showIf.value;
}

const EvaluationNoteForm = forwardRef(function EvaluationNoteForm(
  { readOnly = false, initialContenu = null, initialDataKey = "default" },
  ref
) {
  const [contenu, setContenu] = useState(() => ({
    ...emptyEvaluationNoteContenu(),
    ...(initialContenu && typeof initialContenu === "object" ? initialContenu : {}),
  }));

  useEffect(() => {
    if (initialContenu && typeof initialContenu === "object") {
      setContenu({ ...emptyEvaluationNoteContenu(), ...initialContenu });
    }
  }, [initialDataKey]);

  const setField = (key, value) => {
    setContenu((prev) => {
      const next = { ...prev, [key]: value };
      const toClear = EVALUATION_NOTE_CONDITIONAL_CLEAR[key];
      if (toClear && value !== "Oui") {
        toClear.forEach((k) => {
          next[k] = "";
        });
      }
      return next;
    });
  };

  useImperativeHandle(ref, () => ({
    getPayload: () => ({
      contenu: sanitizeEvaluationNoteContenu(contenu),
    }),
  }));

  return (
    <div className="evn-step3 pp-step3">
      <style>{EVN_STEP3_FORM_STYLES}</style>

      {EVALUATION_NOTE_SECTIONS.map((section, sectionIndex) => {
        const visibleFields = section.fields.filter((f) => isFieldVisible(f, contenu));
        if (visibleFields.length === 0) return null;

        return (
          <div className="pp3-card" key={section.id} id={`eval-note-sec-${section.id}`}>
            <div className="pp3-card-header">
              <div className="pp3-card-title">
                <div className="pp3-card-number">{sectionIndex + 1}</div>
                {section.title}
              </div>
            </div>

            <div className="pp3-grid">
              {visibleFields.map((field) => {
                const fieldId = `eval-note-${field.key}`;

                if (field.type === "ouiNon") {
                  return (
                    <div className="pp3-form-group pp3-full-width" key={field.key}>
                      <label htmlFor={fieldId}>
                        <HelpCircle size={16} color="#64748b" aria-hidden />
                        {field.label}
                      </label>
                      <select
                        id={fieldId}
                        className="pp3-select pp3-select-narrow"
                        disabled={readOnly}
                        value={contenu[field.key]}
                        onChange={(e) => setField(field.key, e.target.value)}
                      >
                        <option value="">Sélectionner…</option>
                        <option value="Oui">Oui</option>
                        <option value="Non">Non</option>
                      </select>
                    </div>
                  );
                }

                return (
                  <div className="pp3-form-group pp3-full-width" key={field.key}>
                    <label htmlFor={fieldId}>
                      <FileText size={16} color="#64748b" aria-hidden />
                      {field.label}
                    </label>
                    <textarea
                      id={fieldId}
                      className="pp3-textarea"
                      rows={5}
                      disabled={readOnly}
                      value={contenu[field.key]}
                      onChange={(e) => setField(field.key, e.target.value)}
                      placeholder="Saisir votre réponse…"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
});

export default EvaluationNoteForm;
