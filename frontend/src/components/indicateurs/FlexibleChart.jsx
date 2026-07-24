import { useEffect, useRef } from "react";
import { chartTypeDef, scatterPointsFromSeries } from "../../ims/observatoire/chartCatalog";
import { buildCartesianChartOptions, resolveChartMeta } from "./chartAxisUtils";

/** Rendu Chart.js selon indicateur dynamique (API). */
export default function FlexibleChart({ indicator, chartReady, height = "100%" }) {
  const canvasRef = useRef(null);
  const instRef = useRef(null);

  useEffect(() => {
    if (!chartReady || !indicator || !canvasRef.current || !window.Chart) return;
    if (instRef.current) {
      instRef.current.destroy();
      instRef.current = null;
    }
    const labels = indicator.labels || [];
    const data = (indicator.data || []).map((v) => Number(v));
    if (!labels.length || !data.length) return;

    const chartType = indicator.chartType || indicator.chart_type || "line";
    const def = chartTypeDef(chartType);
    const meta = resolveChartMeta(
      {
        xAxisLabel: indicator.xAxisLabel || indicator.xUnit,
        yAxisLabel: indicator.yAxisLabel || indicator.yUnit,
      },
      {},
    );
    const color = indicator.color || "#006C52";
    const type = def.chartJs || "line";

    if (type === "doughnut" || type === "pie" || type === "polarArea") {
      instRef.current = new window.Chart(canvasRef.current.getContext("2d"), {
        type,
        data: {
          labels,
          datasets: [
            {
              data,
              backgroundColor: ["#006C52", "#33B593", "#66CDB4", "#1A5FA8", "#005541"],
              borderWidth: 2,
              borderColor: "#fff",
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: "bottom" } },
        },
      });
      return () => instRef.current?.destroy();
    }

    if (type === "scatter") {
      const points = scatterPointsFromSeries(labels, data);
      const opts = buildCartesianChartOptions(meta, { xMaxRotation: 0 });
      opts.scales.x.type = "linear";
      instRef.current = new window.Chart(canvasRef.current.getContext("2d"), {
        type: "scatter",
        data: {
          datasets: [
            {
              label: indicator.title || "",
              data: points,
              backgroundColor: color,
              borderColor: color,
              pointRadius: 5,
            },
          ],
        },
        options: opts,
      });
      return () => instRef.current?.destroy();
    }

    const isHoriz = chartType === "horizontalBar";
    const opts = buildCartesianChartOptions(meta, { xMaxRotation: isHoriz ? 35 : 0 });
    if (isHoriz) opts.indexAxis = "y";

    instRef.current = new window.Chart(canvasRef.current.getContext("2d"), {
      type: isHoriz ? "bar" : type,
      data: {
        labels,
        datasets: [
          {
            data,
            borderColor: color,
            backgroundColor: type === "line" ? `${color}18` : color,
            fill: type === "line",
            tension: 0.35,
            borderRadius: type === "bar" || isHoriz ? 6 : 0,
          },
        ],
      },
      options: opts,
    });
    return () => instRef.current?.destroy();
  }, [indicator, chartReady]);

  return (
    <div style={{ height, width: "100%", position: "relative" }}>
      <canvas ref={canvasRef} />
    </div>
  );
}
