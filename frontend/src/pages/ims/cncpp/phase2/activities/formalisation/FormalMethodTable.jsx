import React from "react";
import { Brain, Briefcase, ClipboardList, FileText, Target } from "lucide-react";
import {
  ANALYSIS_LOGIC_TYPES,
  EVALUATION_METHOD_COLUMNS,
  EVALUATION_METHOD_ROWS,
} from "./formalisationStep2Data";

const HEADER_ICONS = {
  file: ClipboardList,
  list: FileText,
  target: Target,
  briefcase: Briefcase,
};

export default function FormalMethodTable() {
  return (
    <div className="formal-method-table-wrap">
      <div className="formal-method-table" role="table" aria-label="Méthodes d'évaluation ex-ante">
        <div
          className="formal-method-thead-pill"
        role="rowgroup"
        aria-label="En-tête du tableau des méthodes"
      >
        <div className="formal-method-thead" role="row">
          {EVALUATION_METHOD_COLUMNS.map((col) => {
            const Icon = HEADER_ICONS[col.icon];
            return (
              <div className="formal-method-th" role="columnheader" key={col.key}>
                <span className="formal-method-th-icon">
                  <Icon size={17} strokeWidth={1.85} aria-hidden />
                </span>
                <span className="formal-method-th-label">{col.label}</span>
              </div>
            );
          })}
        </div>
        </div>

        <div className="formal-method-table-body">
          <div role="rowgroup">
          {EVALUATION_METHOD_ROWS.map((row) => {
            const Icon = row.icon;
            return (
              <div className="formal-method-row" role="row" key={row.num}>
                <div className="formal-method-type-cell" role="cell">
                  <span className="formal-method-row-num">{row.num}</span>
                  <div className="formal-method-row-icon">
                    <Icon size={24} strokeWidth={1.75} aria-hidden />
                  </div>
                  <h3 className="formal-method-row-title">{row.title}</h3>
                </div>
                <div className="formal-method-text-cell" role="cell">
                  <p>
                    {row.description}
                    {row.descriptionNote ? (
                      <>
                        {" "}
                        <span className="formal-method-description-note">{row.descriptionNote}</span>
                      </>
                    ) : null}
                  </p>
                </div>
                <div className="formal-method-text-cell" role="cell">
                  <ul className="formal-method-bullets">
                    {row.usages.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="formal-method-text-cell" role="cell">
                  <ul className="formal-method-bullets">
                    {row.examples.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>

      <section className="formal-method-logic" aria-label="Logique de l'analyse">
        <div className="formal-method-logic-title">
          <div className="formal-method-logic-icon">
            <Brain size={24} strokeWidth={1.75} aria-hidden />
          </div>
          <span>
            Logique de l&apos;analyse
            <br />
            (3 types)
          </span>
        </div>
        <div className="formal-method-logic-flow">
          {ANALYSIS_LOGIC_TYPES.map((item, index) => {
            const Icon = item.icon;
            return (
              <React.Fragment key={item.label}>
                {index > 0 && <span className="formal-method-logic-connector" aria-hidden />}
                <span className={`formal-method-logic-pill formal-method-logic-pill--${item.variant}`}>
                  <Icon size={18} strokeWidth={1.75} aria-hidden />
                  {item.label}
                </span>
              </React.Fragment>
            );
          })}
        </div>
      </section>
    </div>
  );
}



