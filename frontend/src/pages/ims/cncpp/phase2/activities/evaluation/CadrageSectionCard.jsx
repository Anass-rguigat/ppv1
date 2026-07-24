import React from "react";

export default function CadrageSectionCard({ num, title, icon: Icon, bullets }) {
  return (
    <article className="cadrage-card">
      {/* Floating circular icon badge on the left */}
      <div className="cadrage-card-icon-container">
        <div className="cadrage-card-icon-badge">
          <Icon size={24} strokeWidth={1.75} />
        </div>
      </div>

      {/* Rounded white card content on the right */}
      <div className="cadrage-card-content">
        <header className="cadrage-card-header">
          {num !== null && num !== undefined && (
            <span className="cadrage-card-num-badge">{num}</span>
          )}
          <h3 className="cadrage-card-title">{title}</h3>
        </header>

        <ul className="cadrage-card-bullets">
          {bullets.map((item, idx) => (
            <li key={idx} className="cadrage-bullet-item">
              <span className="cadrage-bullet-dot" />
              <span className="cadrage-bullet-text">{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
