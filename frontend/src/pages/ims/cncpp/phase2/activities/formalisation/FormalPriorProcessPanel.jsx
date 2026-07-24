import React, { Fragment } from "react";
import { ChevronRight } from "lucide-react";
import PriorBulletText from "./PriorBulletText";

export default function FormalPriorProcessPanel({ steps }) {
  return (
    <div className="formal-process-merged">
      <ol className="formal-prior-header">
        {steps.map((step, index) => (
          <Fragment key={step.num}>
            {index > 0 && <li className="formal-prior-header-vrule" aria-hidden />}
            <li className={`formal-prior-header-seg formal-prior-header-seg--${step.num}`}>
              <span className="formal-prior-header-num">{step.num}</span>
              <span className="formal-prior-header-text">
                {step.titleLines ? (
                  step.titleLines.map((line) => <span key={line}>{line}</span>)
                ) : (
                  step.title
                )}
              </span>
            </li>
          </Fragment>
        ))}
      </ol>

      <div className="formal-prior-body">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <div className="formal-prior-col" key={step.num}>
              {index > 0 && (
                <ChevronRight className="formal-prior-col-chevron" size={20} strokeWidth={2.5} aria-hidden />
              )}
              <div className="formal-prior-col-icon-outer">
                <div className="formal-prior-col-icon-inner">
                  <Icon size={34} strokeWidth={1.5} aria-hidden />
                </div>
              </div>
              <div className="formal-prior-col-connector" aria-hidden>
                <span className="formal-prior-col-connector-dot" />
              </div>
              <ul className="formal-prior-col-bullets">
                {step.bullets.map((parts, bulletIndex) => (
                  <li key={bulletIndex}>
                    <PriorBulletText parts={parts} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
