import React from "react";
import { STEP3_INFO_BULLETS } from "./formalisationStep3Data";

export default function FormalStep3InfoNote() {
  return (
    <aside className="formal-step3-info" aria-label="Note informative">
      <span className="formal-step3-info-icon" aria-hidden>
        i
      </span>
      <ul className="formal-step3-info-list">
        {STEP3_INFO_BULLETS.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </aside>
  );
}
