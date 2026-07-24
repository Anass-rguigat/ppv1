import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { CHART_TYPES, chartTypeDef, emptyIndicator } from "../../../ims/observatoire/chartCatalog";
import { adminIndicatorPreviewReady } from "../../../ims/observatoire/indicatorPreview";
import ObsIndicatorPreviewModal, {
  ObsIndicatorPreviewButton,
} from "./ObsIndicatorPreviewModal";
import "./obsFormEditors.css";

export default function ObsIndicatorEditor({
  indicators,
  onChange,
  title = "Indicateurs nationaux",
  embedded = false,
}) {
  const list = indicators?.length ? indicators : [];
  const [previewIdx, setPreviewIdx] = useState(null);

  const setList = (next) => onChange(next);

  const updateInd = (idx, patch) => {
    const next = [...list];
    next[idx] = { ...next[idx], ...patch };
    setList(next);
  };

  const updatePoint = (indIdx, ptIdx, patch) => {
    const next = [...list];
    const pts = [...(next[indIdx].points || [])];
    pts[ptIdx] = { ...pts[ptIdx], ...patch };
    next[indIdx] = { ...next[indIdx], points: pts };
    setList(next);
  };

  const previewIndicator = previewIdx != null ? list[previewIdx] : null;

  return (
    <div className="obs-form-editor obs-indicator-editor">
      <header className="obs-form-editor__head">
        <h3 className="obs-form-editor__title">{title}</h3>
        {!embedded ? (
          <p className="obs-form-editor__lead">
            Renseignez les points de données puis cliquez sur <strong>Aperçu portail</strong> pour voir le
            graphique en plein format, tel qu&apos;il apparaîtra sur la page publique.
          </p>
        ) : (
          <p className="obs-form-editor__lead">
            Après saisie des valeurs, ouvrez l&apos;aperçu portail pour valider le rendu du graphique.
          </p>
        )}
      </header>

      <div className="obs-form-editor__cards">
        {list.map((ind, i) => {
          const def = chartTypeDef(ind.chart_type);
          const pts = ind.points?.length ? ind.points : [{ label: "", value_numeric: 0, sort_order: 0 }];
          const chartLabel = CHART_TYPES.find((t) => t.id === (ind.chart_type || "line"))?.label || "Graphique";
          const colorHex = ind.color_hex || "#006C52";
          const canPreview = adminIndicatorPreviewReady(ind);

          return (
            <article key={i} className="obs-form-card">
              <div className="obs-form-card__toolbar">
                <span className="obs-form-card__badge">
                  <span className="obs-form-card__badge-dot" aria-hidden />
                  Indicateur {i + 1} · {chartLabel}
                </span>
                <div className="obs-form-card__toolbar-actions">
                  <ObsIndicatorPreviewButton indicator={ind} onClick={() => setPreviewIdx(i)} />
                  <button
                    type="button"
                    className="obs-form-card__delete"
                    onClick={() => setList(list.filter((_, k) => k !== i))}
                    aria-label={`Supprimer indicateur ${i + 1}`}
                  >
                    <Trash2 size={14} />
                    Supprimer
                  </button>
                </div>
              </div>

              <div className="obs-form-card__body">
                <div className="obs-form-field">
                  <label htmlFor={`ind-type-${i}`}>Type de graphique</label>
                  <select
                    id={`ind-type-${i}`}
                    value={ind.chart_type || "line"}
                    onChange={(e) => updateInd(i, { chart_type: e.target.value })}
                  >
                    {CHART_TYPES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="obs-form-field">
                  <label htmlFor={`ind-title-${i}`}>Titre</label>
                  <input
                    id={`ind-title-${i}`}
                    value={ind.title || ""}
                    onChange={(e) => updateInd(i, { title: e.target.value })}
                    placeholder="ex. Évolution de la disponibilité en eau"
                  />
                </div>

                <div className="obs-form-field">
                  <label htmlFor={`ind-desc-${i}`}>Description</label>
                  <input
                    id={`ind-desc-${i}`}
                    value={ind.description || ""}
                    onChange={(e) => updateInd(i, { description: e.target.value })}
                    placeholder="Courte légende sous le titre"
                  />
                </div>

                <div className="obs-form-grid-2">
                  {def.hasX ? (
                    <div className="obs-form-field">
                      <label htmlFor={`ind-x-${i}`}>Unité axe X</label>
                      <input
                        id={`ind-x-${i}`}
                        value={ind.x_unit || ""}
                        onChange={(e) => updateInd(i, { x_unit: e.target.value })}
                        placeholder="Année"
                      />
                    </div>
                  ) : null}
                  {def.hasY ? (
                    <div className="obs-form-field">
                      <label htmlFor={`ind-y-${i}`}>Unité axe Y</label>
                      <input
                        id={`ind-y-${i}`}
                        value={ind.y_unit || ""}
                        onChange={(e) => updateInd(i, { y_unit: e.target.value })}
                        placeholder="m³/an par habitant"
                      />
                    </div>
                  ) : null}
                  <div className="obs-form-field">
                    <label htmlFor={`ind-color-${i}`}>Couleur</label>
                    <div className="obs-form-color">
                      <input
                        id={`ind-color-${i}`}
                        type="color"
                        value={colorHex}
                        onChange={(e) => updateInd(i, { color_hex: e.target.value })}
                        aria-label="Couleur du graphique"
                      />
                      <input
                        type="text"
                        value={colorHex}
                        onChange={(e) => updateInd(i, { color_hex: e.target.value })}
                        placeholder="#006C52"
                        pattern="^#[0-9A-Fa-f]{6}$"
                      />
                    </div>
                  </div>
                </div>

                <div className="obs-form-field">
                  <label>Points de données</label>
                  <div className="obs-ind-points">
                    <div className="obs-ind-points__head">
                      <span>{def.hasX ? "Catégorie (axe X)" : "Libellé"}</span>
                      <span>{def.hasY ? "Valeur (axe Y)" : "Valeur"}</span>
                      <span aria-hidden />
                    </div>
                    {pts.map((pt, j) => (
                      <div key={j} className="obs-ind-point-row">
                        <input
                          value={pt.label}
                          onChange={(e) => updatePoint(i, j, { label: e.target.value })}
                          placeholder={def.hasX ? "2020" : "Libellé"}
                          aria-label={`Catégorie point ${j + 1}`}
                        />
                        <input
                          type="number"
                          step="any"
                          value={pt.value_numeric}
                          onChange={(e) =>
                            updatePoint(i, j, { value_numeric: parseFloat(e.target.value) || 0 })
                          }
                          aria-label={`Valeur point ${j + 1}`}
                        />
                        <div className="obs-ind-point-row__del">
                          <button
                            type="button"
                            className="ind-btn ind-btn-ghost"
                            onClick={() =>
                              updateInd(i, {
                                points: pts.filter((_, k) => k !== j),
                              })
                            }
                            disabled={pts.length <= 1}
                            aria-label={`Supprimer point ${j + 1}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="obs-form-card__actions">
                  <div className="obs-form-card__actions-left">
                    <button
                      type="button"
                      className="ind-btn ind-btn-ghost"
                      onClick={() =>
                        updateInd(i, {
                          points: [...pts, { label: "", value_numeric: 0, sort_order: pts.length }],
                        })
                      }
                    >
                      <Plus size={14} /> Ajouter une valeur
                    </button>
                  </div>
                  <ObsIndicatorPreviewButton indicator={ind} onClick={() => setPreviewIdx(i)} />
                </div>

                {!canPreview ? (
                  <p className="obs-ind-preview-hint">
                    Saisissez au moins un libellé ou une valeur, puis ouvrez l&apos;aperçu pour voir le
                    graphique complet.
                  </p>
                ) : null}
              </div>
            </article>
          );
        })}
      </div>

      <div className="obs-form-editor__add">
        <button
          type="button"
          className="ind-btn ind-btn-ok"
          onClick={() => setList([...list, { ...emptyIndicator(), sort_order: list.length }])}
        >
          <Plus size={16} /> Ajouter un indicateur
        </button>
      </div>

      <ObsIndicatorPreviewModal
        indicator={previewIndicator}
        index={previewIdx ?? 0}
        open={previewIdx != null && Boolean(previewIndicator)}
        onClose={() => setPreviewIdx(null)}
      />
    </div>
  );
}
