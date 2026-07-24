import { useEffect, useState } from "react";
import {
  PORTAL_LINK_CUSTOM,
  PORTAL_LINK_GROUPS,
  isKnownPortalLink,
  portalLinkLabel,
} from "./portalPublicLinkOptions";

export default function PortalLinkSelect({ value, onChange, label, hint, id, fullWidth = true, compact = false }) {
  const href = value || "";
  const [customMode, setCustomMode] = useState(() => Boolean(href) && !isKnownPortalLink(href));

  useEffect(() => {
    if (isKnownPortalLink(href)) {
      setCustomMode(false);
      return;
    }
    if (href) {
      setCustomMode(true);
    }
  }, [href]);

  const selectValue = isKnownPortalLink(href) ? href : customMode ? PORTAL_LINK_CUSTOM : "";
  const showCustomInput = customMode || selectValue === PORTAL_LINK_CUSTOM;

  return (
    <div className={`ind-field${fullWidth ? " ind-field-full" : ""} portal-link-select${compact ? " portal-link-select--compact" : ""}`}>
      {label ? <label htmlFor={id}>{label}</label> : null}
      <select
        id={id}
        value={selectValue}
        onChange={(event) => {
          const next = event.target.value;
          if (next === PORTAL_LINK_CUSTOM) {
            setCustomMode(true);
            if (isKnownPortalLink(href)) onChange("");
            return;
          }
          setCustomMode(false);
          onChange(next);
        }}
      >
        <option value="">— Choisir une page —</option>
        {PORTAL_LINK_GROUPS.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </optgroup>
        ))}
        <option value={PORTAL_LINK_CUSTOM}>URL personnalisée…</option>
      </select>
      {showCustomInput ? (
        <input
          type="text"
          className="portal-link-select__custom-input"
          value={href}
          placeholder="/chemin-interne, #section ou https://…"
          onChange={(event) => onChange(event.target.value)}
        />
      ) : null}
      {href && !showCustomInput && !compact ? (
        <p className="ind-field-help">
          Destination : <code>{href}</code> ({portalLinkLabel(href)})
        </p>
      ) : null}
      {hint ? <p className="ind-field-help">{hint}</p> : null}
    </div>
  );
}
