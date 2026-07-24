import { useEffect, useId, useRef, useState } from "react";
import { obsPublicFetch } from "../../ims/obsApi";
import {
  normalizeRegionalWorkspace,
  regionalWorkspaceHasPublishedContent,
} from "../../pages/public/politiques/useObsPublic";
import { buildCartesianChartOptions, resolveChartMeta } from "./chartAxisUtils";
import DomainPolicyRegionalBlock from "./region/DomainPolicyRegionalBlock";
import KpiCarousel from "./KpiCarousel";
import NationalIndicatorsRow from "./NationalIndicatorsRow";
import PolicyDocumentsCarousel from "./PolicyDocumentsCarousel";
import "./indicatorDomainAnalysePanel.bundle.css";

function ChartCanvas({ canvasId, indicateur, chartType, chartReady }) {
  const ref = useRef(null);
  const instanceRef = useRef(null);

  useEffect(() => {
    if (!chartReady || !indicateur || !ref.current || !window.Chart) return;
    if (instanceRef.current) {
      instanceRef.current.destroy();
      instanceRef.current = null;
    }

    const chartData = chartType === "chart1" ? indicateur.chart1 : indicateur.chart2;
    const rawMeta = chartType === "chart1" ? indicateur.chart1Meta : indicateur.chart2Meta;
    const meta = resolveChartMeta(rawMeta, {
      xAxisLabel: chartType === "chart1" ? "Année" : "Région administrative",
      yAxisLabel: chartType === "chart1" ? "m³/an par habitant" : "Indice relatif",
    });
    if (!chartData?.labels?.length || !Array.isArray(chartData.data)) return;
    const isNarrow = window.matchMedia("(max-width: 680px)").matches;
    const chartOpts = buildCartesianChartOptions(meta, {
      isNarrow,
      xMaxRotation: chartType === "chart2" ? 35 : 0,
    });

    if (chartType === "chart1") {
      instanceRef.current = new window.Chart(ref.current.getContext("2d"), {
        type: "line",
        data: {
          labels: chartData.labels,
          datasets: [
            {
              label: indicateur.label || "Série",
              data: chartData.data,
              borderColor: chartData.color,
              backgroundColor: `${chartData.color}18`,
              fill: true,
              borderWidth: 2.5,
              tension: 0.4,
              pointRadius: 4,
              pointBackgroundColor: chartData.color,
              pointBorderColor: "#fff",
              pointBorderWidth: 2,
            },
          ],
        },
        options: chartOpts,
      });
    } else {
      const colors = chartData.data.map((v, i) => (i === 0 ? chartData.color : `${chartData.color}99`));
      instanceRef.current = new window.Chart(ref.current.getContext("2d"), {
        type: "bar",
        data: {
          labels: chartData.labels,
          datasets: [
            {
              label: indicateur.label || "Série",
              data: chartData.data,
              backgroundColor: colors,
              borderRadius: 6,
              borderSkipped: false,
            },
          ],
        },
        options: chartOpts,
      });
    }

    return () => {
      if (instanceRef.current) {
        instanceRef.current.destroy();
        instanceRef.current = null;
      }
    };
  }, [indicateur, chartType, chartReady]);

  return <canvas ref={ref} id={canvasId} />;
}

/**
 * Bloc d’analyse (hero, KPI, contexte, graphiques) — utilisé notamment par le tableau de bord
 * « Politiques publiques » (/politiques/domaines).
 */
function hasKpi(indicator, key) {
  const v = indicator?.[key];
  return v != null && String(v).trim() !== "";
}

export default function IndicatorDomainAnalysePanel({
  indicator,
  visibility: visibilityProp,
  visible = true,
  className = "",
  layout = "standalone",
  emptyMessage = "Aucun indicateur n'a encore été renseigné pour cette fiche. Les sections apparaîtront au fur et à mesure de la saisie dans le portail public.",
  regionalWorkspace = null,
  policy = null,
  policySlug = null,
  domain = null,
  year = null,
  documents = null,
  /** Si true : n'appelle pas l'API publique (aperçu IMS / non publié). */
  lockRegionalFromProps = false,
}) {
  const uid = useId().replace(/:/g, "");
  const ctxTripleTitleId = `ctx-triple-${uid}`;
  const chartId1 = `${uid}-c1`;
  const chartId2 = `${uid}-c2`;
  const [chartReady, setChartReady] = useState(() => typeof window !== "undefined" && Boolean(window.Chart));
  const [resolvedRegional, setResolvedRegional] = useState(() =>
    normalizeRegionalWorkspace(regionalWorkspace),
  );
  const [regionalLoading, setRegionalLoading] = useState(false);

  const slugForFetch = policySlug || policy?.slug || policy?.id;

  useEffect(() => {
    if (!slugForFetch || lockRegionalFromProps) {
      setResolvedRegional(normalizeRegionalWorkspace(regionalWorkspace));
      setRegionalLoading(false);
      return undefined;
    }
    let cancelled = false;
    setRegionalLoading(true);
    obsPublicFetch(`/policies/${encodeURIComponent(slugForFetch)}`, { year })
      .then((data) => {
        if (!cancelled) {
          setResolvedRegional(normalizeRegionalWorkspace(data.regionalWorkspace));
        }
      })
      .catch(() => {
        if (!cancelled) setResolvedRegional(normalizeRegionalWorkspace(regionalWorkspace));
      })
      .finally(() => {
        if (!cancelled) setRegionalLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slugForFetch, year, regionalWorkspace, lockRegionalFromProps]);

  useEffect(() => {
    if (window.Chart) {
      setChartReady(true);
      return undefined;
    }

    const existingScript = document.querySelector("script[data-chartjs=\"true\"]");
    if (existingScript) {
      const onLoad = () => setChartReady(true);
      if (window.Chart) setChartReady(true);
      else existingScript.addEventListener("load", onLoad);
      return () => existingScript.removeEventListener("load", onLoad);
    }

    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js";
    script.dataset.chartjs = "true";
    script.onload = () => setChartReady(true);
    document.head.appendChild(script);
    return undefined;
  }, []);

  const hasRegionalWorkspace = regionalWorkspaceHasPublishedContent(resolvedRegional);
  const hasDocuments = Array.isArray(documents) && documents.length > 0;
  const resolvedIndicator =
    indicator ||
    (policy?.title || policy?.label
      ? {
          label: policy.title || policy.label,
          parentLabel: domain?.label || null,
        }
      : null);

  if (!resolvedIndicator && !hasDocuments && !hasRegionalWorkspace) {
    return (
      <div
        className={className}
        style={{
          padding: 32,
          textAlign: "center",
          color: "#64748b",
          fontFamily: "'DM Sans', sans-serif",
        }}
      >
        <p style={{ margin: 0, maxWidth: 480, marginLeft: "auto", marginRight: "auto", lineHeight: 1.5 }}>
          {emptyMessage}
        </p>
      </div>
    );
  }

  const indicatorData = { ...(resolvedIndicator || { label: policy?.title || policy?.label || "" }) };
  if (!indicatorData.ctx && policy?.context) {
    indicatorData.ctx = policy.context;
  }
  if (!indicatorData.strategicHorizon && policy?.strategicHorizon) {
    indicatorData.strategicHorizon = policy.strategicHorizon;
  }
  const strategicHorizon = String(indicatorData.strategicHorizon || "").trim();

  const visibility = {
    ...(visibilityProp || {
      hero: !!(indicatorData.label || indicatorData.desc || indicatorData.parentLabel),
      kpiRow: hasKpi(indicatorData, "kpi1") || hasKpi(indicatorData, "kpi2") || hasKpi(indicatorData, "kpi3") || hasKpi(indicatorData, "kpi4"),
      contextBlock: !!indicatorData.ctx,
      objectivesBlock: !!indicatorData.objectiveCtx,
      strategiesBlock:
        (Array.isArray(indicatorData.strategies) && indicatorData.strategies.length > 0) ||
        (Array.isArray(indicatorData.analysisCards) && indicatorData.analysisCards.length > 0),
      analysisBlock:
        (Array.isArray(indicatorData.strategies) && indicatorData.strategies.length > 0) ||
        (Array.isArray(indicatorData.analysisCards) && indicatorData.analysisCards.length > 0),
      chartTemporal: !!(indicatorData.chart1?.labels?.length && indicatorData.chart1?.data?.length),
      chartRegional: !!(indicatorData.chart2?.labels?.length && indicatorData.chart2?.data?.length),
      regionalMap: false,
    }),
    regionalMap: hasRegionalWorkspace,
  };
  if (indicatorData.label || indicatorData.desc || indicatorData.parentLabel) {
    visibility.hero = true;
  }
  if (indicatorData.ctx) {
    visibility.contextBlock = true;
  }

  const strategyRows =
    (Array.isArray(indicatorData.strategies) && indicatorData.strategies.length
      ? indicatorData.strategies
      : indicatorData.analysisCards) || [];

  const nationalKpis =
    Array.isArray(indicatorData.nationalKpis) && indicatorData.nationalKpis.length
      ? indicatorData.nationalKpis
      : null;

  const nationalIndicators =
    Array.isArray(indicatorData.nationalIndicators) && indicatorData.nationalIndicators.length
      ? indicatorData.nationalIndicators
      : null;

  const refYear = indicatorData.referenceYear ?? 2024;
  const chart1Labels = indicatorData.chart1?.labels;
  const seriesEndYear =
    Array.isArray(chart1Labels) && chart1Labels.length > 0
      ? chart1Labels[chart1Labels.length - 1]
      : String(refYear);

  const showTriple =
    visibility.contextBlock || visibility.objectivesBlock || visibility.strategiesBlock || visibility.analysisBlock;

  const legacyKpiCells = [
    { show: hasKpi(indicatorData, "kpi1"), icon: "data_usage", label: "Valeur actuelle", value: indicatorData.kpi1, sub: indicatorData.kpiSub1 },
    { show: hasKpi(indicatorData, "kpi2"), icon: "flag", label: "Référence objectif", value: indicatorData.kpi2, sub: indicatorData.kpiSub2 },
    { show: hasKpi(indicatorData, "kpi3"), icon: "public", label: "Médiane MENA", value: indicatorData.kpi3, sub: indicatorData.kpiSub3 },
    { show: hasKpi(indicatorData, "kpi4"), icon: "schedule", label: "Tendance 5 ans", value: indicatorData.kpi4, sub: indicatorData.kpiSub4 },
  ]
    .filter((c) => c.show)
    .map((c) => ({ label: c.label, value: c.value, sub: c.sub, icon: c.icon }));

  const kpiForCarousel = nationalKpis || legacyKpiCells;

  const panelInner = (
        <div className={`ind-detail-panel${visible ? " visible" : ""}`}>
          {visibility.hero ? (
          <div className="ind-hero">
            <div className="ind-hero-top">
              {indicatorData.icon ? (
              <div className="ind-hero-icon">
                <span className="mat">{indicatorData.icon}</span>
              </div>
              ) : null}
              <div className="ind-hero-meta">
                {indicatorData.parentLabel ? (
                  <div className="ind-hero-domain">{indicatorData.parentLabel}</div>
                ) : indicatorData.domain ? (
                  <div className="ind-hero-domain">{indicatorData.domain}</div>
                ) : null}
                {indicatorData.label ? <div className="ind-hero-title">{indicatorData.label}</div> : null}
                {indicatorData.desc ? <div className="ind-hero-desc">{indicatorData.desc}</div> : null}
                {strategicHorizon ? (
                  <div className="ind-hero-badges" aria-label="Horizon stratégique">
                    <span className="badge badge-green">
                      <span className="mat" aria-hidden>
                        check_circle
                      </span>
                      Horizon {strategicHorizon}
                    </span>
                  </div>
                ) : null}
              </div>
            </div>

            {visibility.kpiRow && kpiForCarousel.length > 0 ? (
              <KpiCarousel kpis={kpiForCarousel} />
            ) : null}
          </div>
          ) : null}

          {showTriple ? (
          <div
            className="context-block context-block--tiered context-block--triple-cols"
            role="region"
            aria-labelledby={ctxTripleTitleId}
          >
            <div className="ctx-section-head">
              <h2 id={ctxTripleTitleId} className="ctx-section-head-title">
                Contexte, Objectifs & Stratégies
              </h2>
            </div>
            <div className="ctx-triple-grid" style={{ gridTemplateColumns: `repeat(${[visibility.contextBlock, visibility.objectivesBlock, visibility.strategiesBlock].filter(Boolean).length}, 1fr)` }}>
              {visibility.contextBlock ? (
              <article className="ctx-col-card">
                <header className="ctx-col-head">
                  <span className="mat ctx-col-icon" aria-hidden>description</span>
                  <span className="ctx-col-title">Contexte</span>
                </header>
                <div className="ctx-col-body ctx-text ctx-plain-text">{indicatorData.ctx}</div>
              </article>
              ) : null}
              {visibility.objectivesBlock ? (
              <article className="ctx-col-card">
                <header className="ctx-col-head">
                  <span className="mat ctx-col-icon" aria-hidden>track_changes</span>
                  <span className="ctx-col-title">Objectifs</span>
                </header>
                <div className="ctx-col-body ctx-text ctx-objectifs-text ctx-plain-text">{indicatorData.objectiveCtx}</div>
              </article>
              ) : null}
              {visibility.strategiesBlock ? (
              <article className="ctx-col-card ctx-col-card--analyse">
                <header className="ctx-col-head">
                  <span className="mat ctx-col-icon" aria-hidden>hub</span>
                  <span className="ctx-col-title">Stratégies</span>
                </header>
                <div className="ctx-analyse-mini-grid">
                  {strategyRows.map((cell, i) => (
                    <div key={i} className="ctx-analyse-tile">
                      {cell.label ? <div className="ctx-analyse-tile-label">{cell.label}</div> : null}
                      {cell.value ? <div className="ctx-analyse-tile-value">{cell.value}</div> : null}
                      {cell.sub ? <div className="ctx-analyse-tile-sub">{cell.sub}</div> : null}
                    </div>
                  ))}
                </div>
              </article>
              ) : null}
            </div>
          </div>
          ) : null}

          {(nationalIndicators?.length || visibility.chartTemporal || visibility.chartRegional) ? (
            <NationalIndicatorsRow
              indicators={
                nationalIndicators ||
                [
                  indicatorData.chart1 && {
                    title: indicatorData.chart1Meta?.title,
                    description: indicatorData.chart1Meta?.subtitle,
                    chartType: indicatorData.chart1Meta?.chartType || "line",
                    labels: indicatorData.chart1.labels,
                    data: indicatorData.chart1.data,
                    color: indicatorData.chart1.color,
                    xAxisLabel: indicatorData.chart1Meta?.xAxisLabel,
                    yAxisLabel: indicatorData.chart1Meta?.yAxisLabel,
                  },
                  indicatorData.chart2 && {
                    title: indicatorData.chart2Meta?.title,
                    description: indicatorData.chart2Meta?.subtitle,
                    chartType: indicatorData.chart2Meta?.chartType || "bar",
                    labels: indicatorData.chart2.labels,
                    data: indicatorData.chart2.data,
                    color: indicatorData.chart2.color,
                    xAxisLabel: indicatorData.chart2Meta?.xAxisLabel,
                    yAxisLabel: indicatorData.chart2Meta?.yAxisLabel,
                  },
                ].filter(Boolean)
              }
              chartReady={chartReady}
            />
          ) : null}

        </div>
  );

  const regionalBlock =
    slugForFetch && !regionalLoading && hasRegionalWorkspace ? (
      <DomainPolicyRegionalBlock
        embed
        domain={domain}
        policy={policy || { title: slugForFetch || "Politique", slug: slugForFetch }}
        year={year ?? refYear}
        regionalWorkspace={resolvedRegional}
        mapSvgId={`${uid}-morocco-map`}
      />
    ) : null;

  const documentsBlock =
    Array.isArray(documents) && documents.length > 0 ? (
      <PolicyDocumentsCarousel documents={documents} />
    ) : null;

  if (layout === "nested") {
    return (
      <div className={`ind-analyse-root${className ? ` ${className}` : ""}`} style={{ fontFamily: "'DM Sans', sans-serif" }}>
        {panelInner}
        {regionalBlock}
        {documentsBlock}
      </div>
    );
  }

  return (
    <div
      className={className}
      style={{
        background: "var(--bg)",
        minHeight: "min(100%, 480px)",
        fontFamily: "'DM Sans', sans-serif",
      }}
    >
      <div className="content-area" style={{ paddingTop: 24 }}>
        {panelInner}
        {regionalBlock}
        {documentsBlock}
      </div>
    </div>
  );
}
