import { useEffect, useId, useRef, useState } from "react";

/**
 * Sélecteur d’année sur mesure (liste alignée sur le déclencheur, palette alignée sur le tableau de bord domaines).
 */
export default function DomainDashboardYearPicker({ years, value, onChange }) {
  const rootRef = useRef(null);
  const listRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(value);
  const listboxId = useId();

  useEffect(() => {
    setHighlight(value);
  }, [value]);

  useEffect(() => {
    if (open) setHighlight(value);
  }, [open, value]);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => {
      listRef.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const selectYear = (y) => {
    onChange(y);
    setOpen(false);
  };

  const onTriggerKeyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setOpen(true);
    }
  };

  const onListKeyDown = (e) => {
    const idx = years.indexOf(highlight);
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight(years[Math.min(years.length - 1, idx + 1)]);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight(years[Math.max(0, idx - 1)]);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      selectYear(highlight);
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div className="dd-year-picker" ref={rootRef}>
      <button
        type="button"
        className="dd-year-picker-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-label={`Année de référence, ${value}. Ouvrir la liste.`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onTriggerKeyDown}
      >
        <span className="material-symbols-outlined mat dd-year-picker-ic" aria-hidden>
          calendar_month
        </span>
        <span className="dd-year-picker-text">
          <span className="dd-year-picker-eyebrow">Année</span>
          <span className="dd-year-picker-value">{value}</span>
        </span>
        <span className="material-symbols-outlined mat dd-year-picker-chevron" aria-hidden>
          {open ? "expand_less" : "expand_more"}
        </span>
      </button>

      {open ? (
        <ul
          ref={listRef}
          id={listboxId}
          className="dd-year-dropdown"
          role="listbox"
          aria-label="Choisir une année"
          tabIndex={-1}
          onKeyDown={onListKeyDown}
        >
          {years.map((y) => {
            const selected = y === value;
            const active = y === highlight;
            return (
              <li key={y} className="dd-year-dropdown-li" role="presentation">
                <button
                  type="button"
                  className={`dd-year-option${selected ? " dd-year-option--selected" : ""}${
                    active ? " dd-year-option--active" : ""
                  }`}
                  role="option"
                  aria-selected={selected}
                  tabIndex={-1}
                  onMouseEnter={() => setHighlight(y)}
                  onClick={() => selectYear(y)}
                >
                  {y}
                  {selected ? (
                    <span className="material-symbols-outlined mat dd-year-option-check" aria-hidden>
                      check
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
