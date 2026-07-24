import { useEffect, useId, useMemo, useState } from "react";
import { MoroccoMap } from "./MoroccoRegionMap";
import KpiCarousel from "../KpiCarousel";
import RegionalIndicatorSlot from "./RegionalIndicatorSlot";
import { kpiListFromRegionEntry, regionHasKpiStrip } from "./regionKpiUtils";
import "./indicatorRegionWorkspace.css";

function ensureChartJs(setReady) {
  if (window.Chart) {
    setReady(true);
    return undefined;
  }
  const existingScript = document.querySelector('script[data-chartjs="true"]');
  if (existingScript) {
    const onLoad = () => setReady(true);
    existingScript.addEventListener("load", onLoad);
    return () => existingScript.removeEventListener("load", onLoad);
  }
  const script = document.createElement("script");
  script.src = "https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js";
  script.dataset.chartjs = "true";
  script.onload = () => setReady(true);
  document.head.appendChild(script);
  return undefined;
}

/**
 * Carte Maroc (gauche) + détail indicateur régional (droite) pour une fiche politique.
 * @param {boolean} embed — intégré sous les graphiques nationaux du panneau indicateur
 */
export default function DomainPolicyRegionalBlock({
  domain,
  policy,
  year,
  regionalWorkspace,
  embed = false,
  mapSvgId = "dd-domainMoroccoMapSVG",
}) {
  const regionSelectId = useId();
  const regionalTitleId = useId();

  const regionMap = regionalWorkspace?.regions || {};

  /** Sélectionnable si au moins un KPI régional ou un graphique (pas les deux requis). */
  const regionHasContent = (entry) => {
    if (!entry) return false;
    if (typeof entry.hasContent === "boolean") return entry.hasContent;
    const hasInd =
      Boolean(entry.hasIndicator) ||
      (Array.isArray(entry.indicators) && entry.indicators.some((x) => x?.labels?.length));
    const hasKpi = Boolean(entry.hasKpis) || regionHasKpiStrip(entry.kpis);
    return hasInd || hasKpi;
  };

  const selectableKeys = useMemo(() => {
    const keys =
      regionalWorkspace?.selectableRegionKeys || regionalWorkspace?.enabledRegionKeys;
    if (Array.isArray(keys) && keys.length) return keys;
    return Object.keys(regionMap).filter((k) => regionHasContent(regionMap[k]));
  }, [regionalWorkspace, regionMap]);

  const linkedKeys = useMemo(() => {
    const keys = regionalWorkspace?.linkedRegionKeys;
    if (Array.isArray(keys) && keys.length) return keys;
    if (selectableKeys.length) return selectableKeys;
    return Object.keys(regionMap);
  }, [regionalWorkspace, selectableKeys, regionMap]);

  const [regionKey, setRegionKey] = useState(selectableKeys[0] || "");

  useEffect(() => {
    setRegionKey((prev) => (selectableKeys.includes(prev) ? prev : selectableKeys[0] || ""));
  }, [selectableKeys, policy?.id]);

  const [chartReady, setChartReady] = useState(Boolean(window.Chart));
  useEffect(() => ensureChartJs(setChartReady), []);

  const regionEntry = regionKey && regionalWorkspace?.regions?.[regionKey];
  const indicateur = regionEntry?.indicateur ?? null;
  const refYear = regionalWorkspace?.referenceYear ?? year;

  const handleSelectRegion = (key) => {
    if (!selectableKeys.includes(key)) return;
    setRegionKey(key);
  };

  const kpiList = useMemo(
    () => kpiListFromRegionEntry(regionEntry?.kpis),
    [regionKey, regionEntry?.kpis],
  );
  const hasKpiStrip = kpiList.length > 0;
  const regionalIndicators = Array.isArray(regionEntry?.indicators)
    ? regionEntry.indicators.filter((x) => x?.labels?.length)
    : regionEntry?.indicateur?.nationalIndicators?.length
      ? regionEntry.indicateur.nationalIndicators
      : regionEntry?.indicateur?.chart1?.labels?.length
        ? [
            {
              title: regionEntry.indicateur.chart1Meta?.title,
              description: regionEntry.indicateur.chart1Meta?.subtitle,
              chartType: "line",
              labels: regionEntry.indicateur.chart1.labels,
              data: regionEntry.indicateur.chart1.data,
              xAxisLabel: regionEntry.indicateur.chart1Meta?.xAxisLabel,
              yAxisLabel: regionEntry.indicateur.chart1Meta?.yAxisLabel,
            },
          ]
        : [];
  const hasIndicators = regionalIndicators.length > 0;
  const isRegionSelectable = Boolean(regionKey && regionEntry && selectableKeys.includes(regionKey));
  const policyTitle = policy?.title || "Politique publique";

  if (!selectableKeys.length) return null;

  const workspace = (
    <div className={`rp-workspace ${embed ? "ind-regional-embed" : "dd-rp-workspace-nested"}`}>
      <div className="rp-main-row">
        <div className="rp-map-pane">
          <div className="dd-rp-map-toolbar">
            <header className="dd-rp-map-heading">
              <span className="dd-rp-map-eyebrow">Carte interactive</span>
              <div className="rp-map-title">Royaume du Maroc</div>
              <div className="dd-rp-map-meta-row">
                <p className="rp-map-sub dd-rp-map-sub">
                  {selectableKeys.length
                    ? `${selectableKeys.length} région(s) avec KPI ou graphique · ref. ${refYear || "—"}`
                    : "Aucune région avec KPI ni graphique pour cette année — régions liées grisées."}
                </p>
                <span className="dd-rp-regions-pill" title="Régions sélectionnables">
                  <span className="mat dd-rp-regions-pill-ic">layers</span>
                  {selectableKeys.length}/{linkedKeys.length}
                </span>
              </div>
            </header>
            {selectableKeys.length > 0 ? (
              <div className="dd-regional-select">
                <label htmlFor={regionSelectId} className="rp-selector-label dd-rp-selector-label">
                  Région affichée
                </label>
                <div className="rp-selector-wrap dd-rp-selector-wrap">
                  <span className="mat rp-selector-icon dd-rp-selector-icon" aria-hidden>
                    location_on
                  </span>
                  <select
                    id={regionSelectId}
                    className="rp-custom-select dd-rp-custom-select"
                    value={regionKey}
                    onChange={(e) => handleSelectRegion(e.target.value)}
                  >
                    {selectableKeys.map((key) => (
                      <option key={key} value={key}>
                        {regionalWorkspace.regions[key]?.name ?? key}
                      </option>
                    ))}
                  </select>
                  <span className="mat rp-selector-arrow dd-rp-selector-arrow" aria-hidden>
                    expand_more
                  </span>
                </div>
              </div>
            ) : null}
          </div>
          <MoroccoMap
            selectedKey={regionKey}
            onSelectRegion={handleSelectRegion}
            enabledRegionKeys={selectableKeys}
            svgId={mapSvgId}
            mapFit="contain"
          />
        </div>

        <div className="rp-detail-pane">
          {isRegionSelectable ? (
            <div key={regionKey} className="rp-region-detail">
              <div className="rp-region-hdr">
                <div className="rp-region-meta" style={{ marginLeft: 0 }}>
                  <div className="rp-region-name">{regionEntry.name}</div>
                </div>
              </div>

              <section className="rp-kpi-section" aria-label="KPI régionaux">
                {hasKpiStrip ? (
                  <KpiCarousel
                    regionKey={regionKey}
                    kpis={kpiList}
                    className="rp-kpi-carousel"
                  />
                ) : (
                  <p className="rp-section-empty">
                    Aucun KPI régional publié pour cette région et cette année de référence.
                  </p>
                )}
              </section>

              <section className="rp-indicators-section" aria-label="Indicateurs régionaux">
                <RegionalIndicatorSlot
                  indicators={regionalIndicators}
                  chartReady={chartReady}
                  emptyMessage={
                    hasIndicators
                      ? undefined
                      : "Aucun indicateur régional (graphique) publié pour cette région et cette année de référence."
                  }
                />
              </section>
            </div>
          ) : (
            <div className="rp-empty-state">
              <div className="rp-empty-orb">
                <span className="mat">map</span>
              </div>
              <div className="rp-empty-title">Sélectionnez une région</div>
              <p className="rp-empty-sub">
                {selectableKeys.length
                  ? "Choisissez une région en vert sur la carte pour afficher les KPI et graphiques régionaux de cette politique."
                  : "Aucun KPI ni graphique régional pour l’année choisie. Les régions sans contenu restent désactivées sur la carte."}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (embed) {
    return (
      <div
        className="context-block context-block--tiered ind-regional-block"
        role="region"
        aria-labelledby={regionalTitleId}
      >
        <div className="ctx-section-head">
          <h2 id={regionalTitleId} className="ctx-section-head-title">
            Indicateur régional
          </h2>
          <p className="ctx-section-lead">
            {policyTitle} — carte interactive et détail par région administrative (données saisies dans le
            portail admin).
          </p>
        </div>
        {workspace}
      </div>
    );
  }

  return (
    <section className="dd-policy-regional" aria-labelledby="dd-policy-regional-title">
      <div className="dd-policy-regional-card">
        <header className="dd-policy-regional-card-hdr">
          <h2 id="dd-policy-regional-title" className="dd-policy-regional-title">
            Indicateur régional
          </h2>
          <p className="dd-policy-regional-lead">{policyTitle} — sélection sur la carte du Maroc.</p>
        </header>
        <div className="dd-policy-regional-card-body">{workspace}</div>
      </div>
    </section>
  );
}
