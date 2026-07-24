import { Building2, FolderTree, Landmark } from "lucide-react";
import "./obsIndicateurIdentification.css";

export function politiqueLabel(p) {
  return p?.title || p?.referentiel_title || p?.canonical_key || `Politique #${p?.id}`;
}

/**
 * Identification indicateur :
 * - politique publique (requis) → titre / domaine / département en découlent
 */
export default function ObsIndicateurIdentification({
  strategicHorizon,
  onStrategicHorizonChange,
  showHorizon = false,
  slug,
  politiques = [],
  politiqueId,
  onPolitiqueIdChange,
  selectedPolitique = null,
  isAdmin = false,
  publishNow,
  onPublishNowChange,
  readOnly = false,
}) {
  const domainLabel =
    selectedPolitique?.domain_label ||
    selectedPolitique?.policyMeta?.domainePolitique ||
    null;
  const deptLabel =
    selectedPolitique?.department ||
    selectedPolitique?.inherited_department_name ||
    null;
  const deptAbbr =
    selectedPolitique?.department_abbr ||
    selectedPolitique?.inherited_department_abbr ||
    null;
  return (
    <div className="obs-ind-id">
      <section className="obs-ind-id__card">
        <header className="obs-ind-id__card-head">
          <span className="obs-ind-id__card-icon" aria-hidden>
            <Landmark size={18} />
          </span>
          <div>
            <h3 className="obs-ind-id__card-title">Identification</h3>
            <p className="obs-ind-id__card-lead">
              Sélectionnez une politique publique : domaine et département en découlent
              automatiquement.
            </p>
          </div>
        </header>

        <div className="obs-ind-id__grid">
          <label className="obs-ind-id__field obs-ind-id__field--full">
            <span className="obs-ind-id__label">
              Politique publique <em>*</em>
            </span>
            <div className="obs-ind-id__select-wrap">
              <select
                className="obs-ind-id__select"
                value={politiqueId || ""}
                onChange={(e) => onPolitiqueIdChange?.(e.target.value)}
                disabled={readOnly}
                required
              >
                <option value="">— Choisir une politique publique —</option>
                {politiques.map((p) => (
                  <option key={p.id} value={p.id}>
                    {politiqueLabel(p)}
                  </option>
                ))}
              </select>
            </div>
            {slug ? (
              <span className="obs-ind-id__hint">
                Identifiant technique : <code>{slug}</code>
              </span>
            ) : null}
          </label>

          {showHorizon ? (
            <label className="obs-ind-id__field">
              <span className="obs-ind-id__label">Horizon stratégique</span>
              <input
                className="obs-ind-id__input"
                value={strategicHorizon || ""}
                onChange={(e) => onStrategicHorizonChange?.(e.target.value)}
                placeholder="ex. 2030"
                disabled={readOnly}
              />
            </label>
          ) : null}

          {selectedPolitique ? (
            <div className="obs-ind-id__inherited">
              <div className="obs-ind-id__ministry-chip">
                <FolderTree size={16} aria-hidden />
                <div>
                  <strong>Domaine : {domainLabel || "— non renseigné —"}</strong>
                </div>
              </div>
              <div className="obs-ind-id__ministry-chip" style={{ marginTop: 10 }}>
                <Building2 size={16} aria-hidden />
                <div>
                  <strong>
                    Département :{" "}
                    {deptAbbr || deptLabel
                      ? `${deptAbbr ? `${deptAbbr} — ` : ""}${deptLabel || ""}`
                      : "—"}
                  </strong>
                </div>
              </div>
            </div>
          ) : null}

          {isAdmin && typeof publishNow === "boolean" && onPublishNowChange ? (
            <label className="obs-ind-id__check">
              <input
                type="checkbox"
                checked={publishNow}
                onChange={(e) => onPublishNowChange(e.target.checked)}
                disabled={readOnly}
              />
              <span>Publier directement sur le portail public</span>
            </label>
          ) : null}
        </div>
      </section>
    </div>
  );
}
