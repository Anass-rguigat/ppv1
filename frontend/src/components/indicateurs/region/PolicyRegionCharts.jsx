import { useEffect, useRef } from "react";
import { axisTooltipCallbacks, buildCartesianChartOptions, resolveChartMeta } from "../chartAxisUtils";

const CHART_COLORS = ["#005541", "#008264", "#33B593", "#008264", "#66CDB4", "#1A5FA8"];

function normalizeSeries(chart, { legacyBar = false } = {}) {
  if (!chart) return null;
  if (legacyBar && typeof chart === "object" && !Array.isArray(chart)) {
    if (chart.r != null && chart.n != null) {
      return { labels: ["Région", "Moyenne des régions"], data: [Number(chart.r), Number(chart.n)] };
    }
  }
  if (Array.isArray(chart)) {
    const data = chart.map((v) => Number(v));
    if (!data.length) return null;
    return { labels: data.map((_, i) => String(i + 1)), data };
  }
  const labels = Array.isArray(chart.labels) ? chart.labels : [];
  const data = Array.isArray(chart.data) ? chart.data.map((v) => Number(v)) : [];
  if (!data.length) return null;
  const outLabels =
    labels.length === data.length
      ? labels
      : data.map((_, i) => (legacyBar && i === 1 ? "Moyenne des régions" : legacyBar ? "Région" : String(i + 1)));
  return { labels: outLabels, data };
}

/** Graphiques régionaux — valeurs (points admin) + noms d'axes (x_axis_label / y_axis_label admin). */
export default function PolicyRegionCharts({ indicateur, chartReady }) {
  const c1Ref = useRef(null);
  const c2Ref = useRef(null);
  const c3Ref = useRef(null);
  const ch1Ref = useRef(null);
  const ch2Ref = useRef(null);
  const ch3Ref = useRef(null);

  const line = normalizeSeries(indicateur?.chart1);
  const compare = normalizeSeries(indicateur?.chart2, { legacyBar: true });
  const breakdown = indicateur?.chart3;
  const hasBreakdown =
    breakdown?.labels?.length && breakdown?.data?.length === breakdown.labels.length;

  const meta1 = resolveChartMeta(indicateur?.chart1Meta, {
    xAxisLabel: "Année",
    yAxisLabel: "m³/an par habitant",
  });
  const meta2 = resolveChartMeta(indicateur?.chart2Meta, {
    xAxisLabel: "",
    yAxisLabel: "m³/an par habitant",
  });
  const meta3 = resolveChartMeta(indicateur?.chart3Meta, {
    xAxisLabel: "",
    yAxisLabel: "",
    legendLabel: "Secteurs de la demande en eau",
  });
  const seriesLabel =
    meta1.legendLabel || meta2.legendLabel || indicateur?.label || "Indicateur régional";

  useEffect(() => {
    if (!chartReady || !indicateur || !window.Chart) return;
    const isNarrow = window.matchMedia("(max-width: 680px)").matches;

    const destroy = (ref) => {
      if (ref.current) {
        ref.current.destroy();
        ref.current = null;
      }
    };
    destroy(ch1Ref);
    destroy(ch2Ref);
    destroy(ch3Ref);

    if (c1Ref.current && line) {
      ch1Ref.current = new window.Chart(c1Ref.current.getContext("2d"), {
        type: "line",
        data: {
          labels: line.labels,
          datasets: [
            {
              label: meta1.legendLabel || indicateur.label || "Série",
              data: line.data,
              borderColor: "#006C52",
              backgroundColor: "rgba(0,108,82,0.07)",
              fill: true,
              borderWidth: 2.5,
              tension: 0.4,
              pointRadius: 4,
              pointBackgroundColor: "#006C52",
              pointBorderColor: "#fff",
              pointBorderWidth: 2,
            },
          ],
        },
        options: buildCartesianChartOptions(meta1, { isNarrow }),
      });
    }

    if (c2Ref.current && compare) {
      ch2Ref.current = new window.Chart(c2Ref.current.getContext("2d"), {
        type: "bar",
        data: {
          labels: compare.labels,
          datasets: [
            {
              label: meta2.legendLabel || indicateur.label || "Comparaison",
              data: compare.data,
              backgroundColor: ["#006C52", "#33B593", "#66CDB4", "#1A5FA8"].slice(
                0,
                compare.data.length,
              ),
              borderRadius: 8,
              borderSkipped: false,
            },
          ],
        },
        options: buildCartesianChartOptions(meta2, { isNarrow, xMaxRotation: 25 }),
      });
    }

    if (c3Ref.current && hasBreakdown) {
      ch3Ref.current = new window.Chart(c3Ref.current.getContext("2d"), {
        type: "doughnut",
        data: {
          labels: breakdown.labels,
          datasets: [
            {
              label: meta3.legendLabel || "Répartition",
              data: breakdown.data,
              backgroundColor: CHART_COLORS.slice(0, breakdown.labels.length),
              borderWidth: 2,
              borderColor: "#fff",
              hoverOffset: 6,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: isNarrow ? "48%" : "58%",
          plugins: {
            legend: {
              position: isNarrow ? "bottom" : "right",
              labels: {
                font: { size: isNarrow ? 10 : 10 },
                color: "#1a1a1a",
                padding: isNarrow ? 10 : 6,
                usePointStyle: true,
                boxWidth: 7,
              },
            },
            tooltip: {
              backgroundColor: "#fff",
              titleColor: "#0D1F1A",
              bodyColor: "#3A524A",
              borderColor: "#DFE8E5",
              borderWidth: 1,
              padding: 8,
              cornerRadius: 8,
              callbacks: {
                label: (ctx) => `${ctx.label} : ${ctx.parsed}%`,
              },
            },
          },
        },
      });
    }

    return () => {
      destroy(ch1Ref);
      destroy(ch2Ref);
      destroy(ch3Ref);
    };
  }, [indicateur, chartReady, line, compare, breakdown, hasBreakdown, meta1, meta2, meta3]);

  if (!line && !compare && !hasBreakdown) return null;

  return (
    <div className="rp-charts-row">
      {line ? (
        <div className="rp-chart-card">
          <div className="rp-chart-card-hdr">
            <div className="rp-chart-card-title">{meta1.title || `Évolution — ${seriesLabel}`}</div>
            <div className="rp-chart-card-sub">{meta1.subtitle || ""}</div>
          </div>
          <div className="rp-chart-card-body">
            <canvas ref={c1Ref} role="img" aria-label={meta1.title || "Courbe d'évolution"} />
          </div>
        </div>
      ) : null}
      {compare ? (
        <div className="rp-chart-card">
          <div className="rp-chart-card-hdr">
            <div className="rp-chart-card-title">
              {meta2.title || `${seriesLabel} — région vs moyenne`}
            </div>
            <div className="rp-chart-card-sub">{meta2.subtitle || ""}</div>
          </div>
          <div className="rp-chart-card-body">
            <canvas ref={c2Ref} role="img" aria-label={meta2.title || "Comparaison régionale"} />
          </div>
        </div>
      ) : null}
      {hasBreakdown ? (
        <div className="rp-chart-card">
          <div className="rp-chart-card-hdr">
            <div className="rp-chart-card-title">
              {meta3.title || `Répartition — ${seriesLabel}`}
            </div>
            <div className="rp-chart-card-sub">{meta3.subtitle || ""}</div>
          </div>
          <div className="rp-chart-card-body">
            <canvas ref={c3Ref} role="img" aria-label={meta3.title || "Répartition sectorielle"} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
