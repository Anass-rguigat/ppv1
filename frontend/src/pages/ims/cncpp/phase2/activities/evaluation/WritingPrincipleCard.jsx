import React from "react";

export default function WritingPrincipleCard({
  title,
  icon: HeaderIcon,
  watermark: WatermarkIcon,
  bullets,
  footer,
}) {
  return (
    <article className="principle-card">
      <header className="principle-card-header">
        <span className="principle-card-header-icon" aria-hidden="true">
          <HeaderIcon size={22} strokeWidth={1.75} />
        </span>
        <h3 className="principle-card-header-title">{title}</h3>
      </header>

      <div className="principle-card-body">
        <ul className="principle-card-bullets">
          {bullets.map((item, idx) => (
            <li key={idx} className="principle-bullet-item">
              <span className="principle-bullet-dot" />
              <span className="principle-bullet-text">{item}</span>
            </li>
          ))}
        </ul>

        {footer?.lines && (
          <div className="principle-card-model-footer">
            <p className="principle-card-model-footer-text">
              {footer.lines.map((line, idx) => (
                <span key={idx} className="principle-card-model-footer-line">
                  {line}
                </span>
              ))}
            </p>
          </div>
        )}

        {WatermarkIcon && (
          <div className="principle-card-watermark" aria-hidden="true">
            <WatermarkIcon size={52} strokeWidth={1.75} />
          </div>
        )}
      </div>
    </article>
  );
}
