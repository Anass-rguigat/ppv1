import React from "react";
import { PROCESS_FOUR_STEPS } from "./formalisationStep3Data";

const HIGHLIGHT_CLASS = {
  efficacite: "formal-highlight--efficacite",
  efficience: "formal-highlight--efficience",
  coherence: "formal-highlight--coherence",
};

function StepText({ step }) {
  if (step.textParts) {
    return (
      <p>
        {step.textParts.map((part, i) =>
          part.type === "plain" ? (
            <React.Fragment key={i}>{part.value}</React.Fragment>
          ) : (
            <span key={i} className={HIGHLIGHT_CLASS[part.type]}>
              {part.value}
            </span>
          )
        )}
      </p>
    );
  }
  return <p>{step.text}</p>;
}

export default function FormalProcessFourSteps() {
  return (
    <div className="formal-process-panel">
      <div className="formal-process-panel-header">PROCESSUS EN 4 ÉTAPES</div>
      <ol className="formal-process-steps">
        {PROCESS_FOUR_STEPS.map((step) => (
          <li className="formal-process-step" key={step.num}>
            <span className="formal-process-step-num">{step.num}</span>
            <div className="formal-process-step-body">
              <span className="formal-process-step-label">{step.label}</span>
              <StepText step={step} />
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
