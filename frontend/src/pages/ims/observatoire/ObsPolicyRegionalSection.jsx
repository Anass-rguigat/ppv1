import { useEffect, useMemo, useState } from "react";
import ObsKpiRepeater from "./ObsKpiRepeater";
import ObsIndicatorEditor from "./ObsIndicatorEditor";
import { emptyKpi } from "../../../ims/observatoire/chartCatalog";
import {
  portalSelectableMapKeys,
  regionalIndicatorHasContent,
  regionalKpiHasContent,
} from "../../../ims/observatoire/regionalPublish";
import "./obsPolicyRegionalSection.css";

function regionPublishStatus(reg, enabled, publishedKeys) {
  if (!enabled) return "inactive";
  if (publishedKeys.includes(reg.mapKey)) return "published";
  return "draft";
}

const BADGE_LABEL = {
  inactive: "Inactive",
  draft: "Brouillon",
  published: "Publiée",
};

export default function ObsPolicyRegionalSection({
  regions,
  years,
  value,
  onChange,
  onReferenceYearChange,
  embedded = false,
}) {
  const catalog = regions || [];
  const byMapKey = useMemo(() => {
    const m = {};
    catalog.forEach((r) => {
      if (r.mapKey) m[r.mapKey] = r;
    });
    return m;
  }, [catalog]);

  const enabledIds = value?.enabled_region_ids || [];
  const enabledKeys = useMemo(
    () =>
      catalog
        .filter((r) => enabledIds.includes(r.id))
        .map((r) => r.mapKey)
        .filter(Boolean),
    [catalog, enabledIds],
  );

  const [editMapKey, setEditMapKey] = useState(enabledKeys[0] || "");
  const [search, setSearch] = useState("");

  const editRegion = editMapKey ? byMapKey[editMapKey] : null;
  const editRegionId = editRegion?.id;
  const ridKey = editRegionId ? String(editRegionId) : "";

  const regionalKpis = value?.regional_kpis || {};
  const regionalIndicators = value?.indicators || {};

  const portalSelectableKeys = useMemo(
    () => portalSelectableMapKeys(enabledKeys, byMapKey, regionalKpis, regionalIndicators),
    [enabledKeys, byMapKey, regionalKpis, regionalIndicators],
  );

  const filteredRegions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return catalog;
    return catalog.filter(
      (r) =>
        r.label?.toLowerCase().includes(q) ||
        r.chef_lieu?.toLowerCase().includes(q) ||
        r.mapKey?.toLowerCase().includes(q),
    );
  }, [catalog, search]);

  const setRegional = (patch) => onChange({ ...value, ...patch });

  useEffect(() => {
    if (editMapKey && enabledKeys.includes(editMapKey)) return;
    setEditMapKey(enabledKeys[0] || "");
  }, [enabledKeys, editMapKey]);

  useEffect(() => {
    if (!ridKey || regionalKpis[ridKey]?.length) return;
    onChange({ ...value, regional_kpis: { ...regionalKpis, [ridKey]: [emptyKpi()] } });
  }, [ridKey]);

  const toggleRegion = (reg, enable) => {
    const ids = [...enabledIds];
    const idx = ids.indexOf(reg.id);
    if (!enable) {
      if (idx < 0) return;
      ids.splice(idx, 1);
      const kpis = { ...regionalKpis };
      const inds = { ...regionalIndicators };
      delete kpis[String(reg.id)];
      delete inds[String(reg.id)];
      setRegional({ enabled_region_ids: ids, regional_kpis: kpis, indicators: inds });
      if (editMapKey === reg.mapKey) {
        const next = catalog.find((r) => ids.includes(r.id));
        setEditMapKey(next?.mapKey || "");
      }
      return;
    }
    if (idx < 0) ids.push(reg.id);
    setRegional({ enabled_region_ids: ids });
    setEditMapKey(reg.mapKey);
  };

  const enableAll = () => {
    const ids = catalog.map((r) => r.id);
    setRegional({ enabled_region_ids: ids });
    if (!editMapKey && catalog[0]?.mapKey) setEditMapKey(catalog[0].mapKey);
  };

  const disableAll = () => {
    setRegional({
      enabled_region_ids: [],
      regional_kpis: {},
      indicators: {},
    });
    setEditMapKey("");
  };

  const setRegionKpis = (items) => {
    if (!ridKey) return;
    setRegional({ regional_kpis: { ...regionalKpis, [ridKey]: items } });
  };

  const setRegionIndicators = (items) => {
    if (!ridKey) return;
    setRegional({ indicators: { ...regionalIndicators, [ridKey]: items } });
  };

  const regionKpiList =
    ridKey && Array.isArray(regionalKpis[ridKey]) && regionalKpis[ridKey].length
      ? regionalKpis[ridKey]
      : [emptyKpi()];
  const regionIndList =
    ridKey && Array.isArray(regionalIndicators[ridKey]) ? regionalIndicators[ridKey] : [];

  const kpiCountFor = (regId) =>
    (regionalKpis[String(regId)] || []).filter(regionalKpiHasContent).length;
  const indCountFor = (regId) =>
    (regionalIndicators[String(regId)] || []).filter(regionalIndicatorHasContent).length;

  return (
    <section className={`obs-regional${embedded ? " obs-regional--embedded" : ""}`}>
      {!embedded ? (
        <header className="obs-regional__head">
          <h2 className="obs-regional__title">Régions administratives</h2>
          <p className="obs-regional__lead">
            Activez les régions concernées par cette politique, puis renseignez KPIs et graphiques pour
            chacune. Sur le portail public, seules les régions avec au moins un KPI ou un graphique
            publié sont cliquables sur la carte.
          </p>
        </header>
      ) : null}

      <div className="obs-regional__toolbar">
        <div className="obs-regional__toolbar-field">
          <label htmlFor="obs-reg-year">Année de référence</label>
          <select
            id="obs-reg-year"
            value={value?.reference_year_id || ""}
            onChange={(e) => {
              const id = e.target.value ? parseInt(e.target.value, 10) : null;
              setRegional({ reference_year_id: id });
              onReferenceYearChange?.(id);
            }}
          >
            <option value="">Par défaut (catalogue)</option>
            {(years || []).map((y) => (
              <option key={y.id} value={y.id}>
                {y.year}
              </option>
            ))}
          </select>
        </div>

        <div className="obs-regional__stats">
          <span className="obs-regional__stat">
            {enabledKeys.length} / {catalog.length} activée{enabledKeys.length !== 1 ? "s" : ""}
          </span>
          <span
            className={`obs-regional__stat${portalSelectableKeys.length ? " obs-regional__stat--ok" : ""}`}
          >
            {portalSelectableKeys.length} publiée{portalSelectableKeys.length !== 1 ? "s" : ""} sur le portail
          </span>
        </div>
      </div>

      <div className="obs-regional__layout">
        <aside className="obs-regional__picker" aria-label="Sélection des régions">
          <div className="obs-regional__picker-head">
            <h3 className="obs-regional__picker-title">Régions</h3>
            <div className="obs-regional__picker-actions">
              <button type="button" onClick={enableAll}>
                Tout
              </button>
              <button type="button" onClick={disableAll}>
                Aucune
              </button>
            </div>
          </div>

          <div className="obs-regional__search">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher une région…"
              aria-label="Rechercher une région"
            />
          </div>

          <div className="obs-regional__list" role="list">
            {filteredRegions.map((reg) => {
              const enabled = enabledIds.includes(reg.id);
              const status = regionPublishStatus(reg, enabled, portalSelectableKeys);
              const active = editMapKey === reg.mapKey && enabled;
              const kpiN = kpiCountFor(reg.id);
              const indN = indCountFor(reg.id);

              return (
                <div
                  key={reg.id}
                  role="listitem"
                  className={`obs-reg-row${active ? " obs-reg-row--active" : ""}`}
                >
                  <div className="obs-reg-row__check">
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={(e) => toggleRegion(reg, e.target.checked)}
                      aria-label={`Activer ${reg.label}`}
                    />
                  </div>
                  <button
                    type="button"
                    className="obs-reg-row__main"
                    disabled={!enabled}
                    onClick={() => setEditMapKey(reg.mapKey)}
                  >
                    <span className="obs-reg-row__name">{reg.label}</span>
                    <span className="obs-reg-row__meta">
                      {reg.chef_lieu || reg.mapKey}
                      {enabled && (kpiN || indN)
                        ? ` · ${kpiN} KPI${kpiN !== 1 ? "s" : ""}${indN ? `, ${indN} graph.` : ""}`
                        : ""}
                    </span>
                  </button>
                  <span className={`obs-reg-badge obs-reg-badge--${status}`}>
                    {BADGE_LABEL[status]}
                  </span>
                </div>
              );
            })}
          </div>
        </aside>

        <div className="obs-regional__editor">
          {editRegion && enabledIds.includes(editRegion.id) ? (
            <>
              <header className="obs-regional__editor-head">
                <h3 className="obs-regional__editor-title">{editRegion.label}</h3>
                <p className="obs-regional__editor-sub">
                  {editRegion.chef_lieu ? `${editRegion.chef_lieu} · ` : ""}
                  KPIs et graphiques affichés pour cette région sur le portail public.
                </p>
              </header>
              <div className="obs-regional__editor-body">
                <div className="obs-regional__editor-block">
                  <ObsKpiRepeater
                    title="KPIs régionaux"
                    items={regionKpiList}
                    onChange={setRegionKpis}
                    referenceYears={years}
                    embedded
                  />
                </div>
                <div className="obs-regional__editor-block">
                  <ObsIndicatorEditor
                    indicators={regionIndList}
                    onChange={setRegionIndicators}
                    title="Graphiques régionaux"
                    embedded
                  />
                </div>
              </div>
            </>
          ) : (
            <div className="obs-regional__editor-empty">
              <p>
                Cochez une ou plusieurs régions dans la liste, puis sélectionnez-en une pour saisir ses
                KPIs et graphiques.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
