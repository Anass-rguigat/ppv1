import React from "react";
import { CRITERIA_TABLE_COLUMNS, CRITERIA_TABLE_OPTIONS } from "./formalisationStep3Data";

export default function FormalCriteriaTable() {
  const criteriaCols = CRITERIA_TABLE_COLUMNS.filter((c) => c.key !== "params");

  return (
    <div className="formal-criteria-table" role="table" aria-label="Tableau des critères d'évaluation">
      <div className="formal-criteria-thead" role="row">
        {CRITERIA_TABLE_COLUMNS.map((col) => (
          <div
            key={col.key}
            className={`formal-criteria-th formal-criteria-th--${col.variant}`}
            role="columnheader"
          >
            {col.label}
          </div>
        ))}
      </div>

      <div className="formal-criteria-tbody">
        <div className="formal-criteria-options-col" role="rowgroup">
          {CRITERIA_TABLE_OPTIONS.map((option, index) => (
            <div
              key={option}
              className={`formal-criteria-option${index < CRITERIA_TABLE_OPTIONS.length - 1 ? " formal-criteria-option--divided" : ""}`}
              role="row"
            >
              <span role="cell">{option}</span>
            </div>
          ))}
        </div>

        {criteriaCols.map((col) => (
          <div
            key={col.key}
            className={`formal-criteria-content formal-criteria-content--${col.key}`}
            role="cell"
          >
            {col.content}
          </div>
        ))}
      </div>
    </div>
  );
}

