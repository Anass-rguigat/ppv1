import { Plus, Trash2 } from "lucide-react";
import { emptyKpi, emptyKpiYearValue } from "../../../ims/observatoire/chartCatalog";
import ObsIconPicker from "./ObsIconPicker";
import "./obsFormEditors.css";

export default function ObsKpiRepeater({
  items,
  onChange,
  title = "KPIs",
  referenceYears = [],
  embedded = false,
}) {
  const list = items?.length ? items : [emptyKpi()];
  const years = (referenceYears || []).filter((y) => y?.year != null);

  const update = (idx, patch) => {
    const next = [...list];
    next[idx] = { ...next[idx], ...patch };
    onChange(next);
  };

  const updateYearValue = (kpiIdx, yvIdx, patch) => {
    const next = [...list];
    const yvs = [...(next[kpiIdx].year_values || [])];
    yvs[yvIdx] = { ...yvs[yvIdx], ...patch };
    const yr = patch.year != null ? years.find((r) => r.year === Number(patch.year)) : null;
    if (yr) yvs[yvIdx].reference_year_id = yr.id;
    next[kpiIdx] = { ...next[kpiIdx], year_values: yvs };
    onChange(next);
  };

  return (
    <div className="obs-form-editor obs-kpi-repeater">
      <header className="obs-form-editor__head">
        <h3 className="obs-form-editor__title">{title}</h3>
        {!embedded ? (
          <p className="obs-form-editor__lead">
            Cochez « Valeur par année » pour un KPI dont la valeur change selon l&apos;année affichée sur le
            portail. Sinon, la valeur reste fixe quelle que soit l&apos;année.
          </p>
        ) : (
          <p className="obs-form-editor__lead">
            Valeur fixe ou liée à l&apos;année sélectionnée sur le portail public.
          </p>
        )}
      </header>

      <div className="obs-form-editor__cards">
        {list.map((kpi, i) => {
          const isYearVar = Boolean(kpi.is_year_variable);
          const yearRows = kpi.year_values?.length ? kpi.year_values : [];
          return (
            <article key={i} className="obs-form-card">
              <div className="obs-form-card__toolbar">
                <span className="obs-form-card__badge">
                  <span className="obs-form-card__badge-dot" aria-hidden />
                  KPI {i + 1}
                </span>
                <button
                  type="button"
                  className="obs-form-card__delete"
                  onClick={() => onChange(list.filter((_, j) => j !== i))}
                  disabled={list.length <= 1}
                  aria-label={`Supprimer KPI ${i + 1}`}
                >
                  <Trash2 size={14} />
                  Supprimer
                </button>
              </div>

              <div className="obs-form-card__body">
                <div className="obs-form-field">
                  <label htmlFor={`kpi-label-${i}`}>Libellé</label>
                  <input
                    id={`kpi-label-${i}`}
                    value={kpi.label || ""}
                    onChange={(e) => update(i, { label: e.target.value })}
                    placeholder="ex. Disponibilité en eau"
                  />
                </div>

                <label className="obs-kpi-toggle">
                  <input
                    type="checkbox"
                    className="obs-kpi-toggle__input"
                    checked={isYearVar}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      update(i, {
                        is_year_variable: checked,
                        year_values:
                          checked && !yearRows.length ? [emptyKpiYearValue(years[0]?.year)] : yearRows,
                        value_display: checked ? "" : kpi.value_display,
                      });
                    }}
                  />
                  <span className="obs-kpi-toggle__text">
                    <strong>Valeur par année</strong>
                    <span>Change avec le sélecteur d&apos;année du portail public</span>
                  </span>
                </label>

                {!isYearVar ? (
                  <div className="obs-form-grid-2">
                    <div className="obs-form-field">
                      <label htmlFor={`kpi-value-${i}`}>Valeur (toutes années)</label>
                      <input
                        id={`kpi-value-${i}`}
                        value={kpi.value_display || ""}
                        onChange={(e) => update(i, { value_display: e.target.value })}
                        placeholder="ex. 620 m³/hab/an"
                      />
                    </div>
                    <div className="obs-form-field">
                      <label htmlFor={`kpi-sub-${i}`}>Sous-texte (optionnel)</label>
                      <input
                        id={`kpi-sub-${i}`}
                        value={kpi.subtitle || ""}
                        onChange={(e) => update(i, { subtitle: e.target.value })}
                        placeholder="ex. Source : HCP"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="obs-form-field">
                    <label>Valeurs par année</label>
                    <div className="obs-kpi-year-rows">
                      {yearRows.map((yv, j) => (
                        <div key={j} className="obs-kpi-year-row">
                          <div className="obs-form-field">
                            <label htmlFor={`kpi-yr-${i}-${j}`}>Année</label>
                            <select
                              id={`kpi-yr-${i}-${j}`}
                              value={
                                yv.year ?? years.find((r) => r.id === yv.reference_year_id)?.year ?? ""
                              }
                              onChange={(e) => {
                                const y = parseInt(e.target.value, 10);
                                const row = years.find((r) => r.year === y);
                                updateYearValue(i, j, {
                                  year: y,
                                  reference_year_id: row?.id ?? null,
                                });
                              }}
                            >
                              <option value="">Choisir…</option>
                              {years.map((r) => (
                                <option key={r.id} value={r.year}>
                                  {r.year}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="obs-form-field">
                            <label htmlFor={`kpi-yv-${i}-${j}`}>Valeur</label>
                            <input
                              id={`kpi-yv-${i}-${j}`}
                              value={yv.value_display || ""}
                              onChange={(e) => updateYearValue(i, j, { value_display: e.target.value })}
                            />
                          </div>
                          <div className="obs-form-field">
                            <label htmlFor={`kpi-ys-${i}-${j}`}>Sous-texte</label>
                            <input
                              id={`kpi-ys-${i}-${j}`}
                              value={yv.subtitle || ""}
                              onChange={(e) => updateYearValue(i, j, { subtitle: e.target.value })}
                            />
                          </div>
                          <div className="obs-kpi-year-row__del">
                            <button
                              type="button"
                              className="ind-btn ind-btn-ghost"
                              onClick={() =>
                                update(i, {
                                  year_values: yearRows.filter((_, k) => k !== j),
                                })
                              }
                              disabled={yearRows.length <= 1}
                              aria-label="Supprimer cette année"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="ind-btn ind-btn-ghost"
                      style={{ marginTop: 10 }}
                      onClick={() =>
                        update(i, {
                          year_values: [
                            ...yearRows,
                            emptyKpiYearValue(
                              years.find((r) => !yearRows.some((yv) => yv.year === r.year))?.year,
                            ),
                          ],
                        })
                      }
                    >
                      <Plus size={14} /> Ajouter une année
                    </button>
                  </div>
                )}

                <hr className="obs-form-divider" />

                <ObsIconPicker
                  label="Icône"
                  value={kpi.icon_key || ""}
                  defaultIcon="insights"
                  onChange={(icon_key) => update(i, { icon_key })}
                />
              </div>
            </article>
          );
        })}
      </div>

      <div className="obs-form-editor__add">
        <button
          type="button"
          className="ind-btn ind-btn-ghost"
          onClick={() => onChange([...list, { ...emptyKpi(), sort_order: list.length }])}
        >
          <Plus size={16} /> Ajouter un KPI
        </button>
      </div>
    </div>
  );
}
