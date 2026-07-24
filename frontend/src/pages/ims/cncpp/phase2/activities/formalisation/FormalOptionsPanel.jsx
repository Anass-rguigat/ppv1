import React from "react";

export default function FormalOptionsPanel({ options }) {
  return (
    <aside className="formal-options-panel" aria-label="Liste des options de mesures">
      <div className="formal-options-track">
        {options.map((option) => {
          const Icon = option.icon;
          return (
            <div className="formal-option-card" key={option.label}>
              <div className="formal-option-icon">
                <Icon size={22} strokeWidth={1.75} aria-hidden />
              </div>
              <span className="formal-option-label">{option.label}</span>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
