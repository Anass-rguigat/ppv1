import React from "react";
import { Info } from "lucide-react";
import { contenuFromQuestionState } from "./formalisationElaborationBridge";
import {
  FORMALISATION_EX_ANTE_QUESTIONS,
  FORMALISATION_EX_ANTE_TABLE_HEADERS,
  emptyFormalisationExAnteReponses,
} from "./formalisationStep4Data";

/**
 * Tableau questionnaire contrôlé par le parent (état `reponses` / `onReponsesChange`).
 */
export default function FormalisationExAnteQuestionsTable({
  reponses,
  onReponsesChange,
  readOnly = false,
}) {
  const rows = { ...emptyFormalisationExAnteReponses(), ...(reponses && typeof reponses === "object" ? reponses : {}) };

  const updateRow = (id, patch) => {
    if (readOnly || !onReponsesChange) return;
    onReponsesChange({
      ...rows,
      [id]: { ...rows[id], ...patch },
    });
  };

  const setOuiNon = (id, value) => updateRow(id, { ouiNon: value });
  const setCommentaires = (id, value) => updateRow(id, { commentaires: value });

  return (
    <div className="fmt4-questions-section">
      <div className="fmt4-callout" role="note">
        <Info size={18} strokeWidth={2} aria-hidden style={{ flexShrink: 0, marginTop: 2 }} />
        <p>
          <strong>Mode guide :</strong> pour chaque question, indiquez Oui ou Non puis précisez vos
          réponses ou commentaires dans la colonne dédiée. Ce tableau reprend la grille d&apos;évaluation
          ex ante de la priorisation des options.
        </p>
      </div>

      <div className="fmt4-questions-wrap">
        <table className="fmt4-questions-table">
          <thead>
            <tr>
              <th className="fmt4-th-question" scope="col">
                {FORMALISATION_EX_ANTE_TABLE_HEADERS.question}
              </th>
              <th className="fmt4-th-ouinon" scope="col">
                {FORMALISATION_EX_ANTE_TABLE_HEADERS.ouiNon}
              </th>
              <th className="fmt4-th-comments" scope="col">
                {FORMALISATION_EX_ANTE_TABLE_HEADERS.commentaires}
              </th>
            </tr>
          </thead>
          <tbody>
            {FORMALISATION_EX_ANTE_QUESTIONS.map((q, index) => {
              const row = rows[q.id] ?? { ouiNon: "", commentaires: "" };
              return (
                <tr key={q.id}>
                  <td data-label={FORMALISATION_EX_ANTE_TABLE_HEADERS.question}>
                    <div className="fmt4-q-label">
                      <span className="fmt4-q-num">Q{index + 1}</span>
                      <span>{q.text}</span>
                    </div>
                  </td>
                  <td data-label={FORMALISATION_EX_ANTE_TABLE_HEADERS.ouiNon}>
                    <div className="fmt4-ouinon-group" role="radiogroup" aria-label={`Réponse Q${index + 1}`}>
                      <label className="fmt4-ouinon-option fmt4-oui">
                        <input
                          type="radio"
                          name={`fmt4-${q.id}`}
                          value="Oui"
                          checked={row.ouiNon === "Oui"}
                          disabled={readOnly}
                          onChange={() => setOuiNon(q.id, "Oui")}
                        />
                        Oui
                      </label>
                      <label className="fmt4-ouinon-option fmt4-non">
                        <input
                          type="radio"
                          name={`fmt4-${q.id}`}
                          value="Non"
                          checked={row.ouiNon === "Non"}
                          disabled={readOnly}
                          onChange={() => setOuiNon(q.id, "Non")}
                        />
                        Non
                      </label>
                    </div>
                  </td>
                  <td data-label={FORMALISATION_EX_ANTE_TABLE_HEADERS.commentaires}>
                    <textarea
                      className="fmt4-comment-input"
                      rows={3}
                      placeholder="Réponses / commentaires…"
                      value={row.commentaires ?? ""}
                      disabled={readOnly}
                      onChange={(e) => setCommentaires(q.id, e.target.value)}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Utilitaire pour construire le corps API depuis l'état formulaire. */
export function formalisationPayloadFromReponses(reponses) {
  return { contenu: contenuFromQuestionState(reponses) };
}
