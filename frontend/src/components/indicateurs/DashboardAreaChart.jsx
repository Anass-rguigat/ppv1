import { useEffect, useMemo, useRef } from "react";

const DEFAULT_COLOR = "#14a382";

/**
 * Courbe d'activité Chart.js — même base CDN que FlexibleChart / DashboardDoughnutChart.
 */
export default function DashboardAreaChart({
  labels = [],
  data = [],
  height = 220,
  color = DEFAULT_COLOR,
  datasetLabel = "Événements",
}) {
  const canvasRef = useRef(null);
  const instRef = useRef(null);

  const chartKey = useMemo(
    () => labels.map((l, i) => `${l}:${data[i] ?? 0}`).join("|"),
    [labels, data],
  );

  useEffect(() => {
    if (!window.Chart || !canvasRef.current || !labels.length) return;

    if (instRef.current) {
      instRef.current.destroy();
      instRef.current = null;
    }

    const ctx = canvasRef.current.getContext("2d");
    instRef.current = new window.Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: datasetLabel,
            data,
            borderColor: color,
            backgroundColor: `${color}40`,
            fill: true,
            tension: 0.35,
            borderWidth: 2.5,
            pointBackgroundColor: "#fff",
            pointBorderColor: color,
            pointBorderWidth: 2.5,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointHoverBackgroundColor: "#fff",
            pointHoverBorderColor: color,
            pointHoverBorderWidth: 3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { top: 8, right: 8, bottom: 0, left: 0 } },
        interaction: { mode: "index", intersect: false },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: "rgba(232, 238, 236, 0.9)",
              borderDash: [4, 4],
              drawBorder: false,
            },
            border: { display: false },
            ticks: {
              precision: 0,
              maxTicksLimit: 5,
              padding: 8,
              font: { family: "Inter, sans-serif", size: 11, weight: "500" },
              color: "#64748b",
            },
          },
          x: {
            grid: { display: false },
            border: { display: false },
            ticks: {
              padding: 6,
              font: { family: "Inter, sans-serif", size: 11, weight: "600" },
              color: "#64748b",
            },
          },
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "rgba(2, 28, 21, 0.92)",
            titleFont: { family: "Inter, sans-serif", size: 12, weight: "600" },
            bodyFont: { family: "Inter, sans-serif", size: 12 },
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label(context) {
                const v = context.parsed?.y ?? 0;
                return ` ${v} événement${v !== 1 ? "s" : ""}`;
              },
            },
          },
        },
      },
    });

    return () => {
      instRef.current?.destroy();
      instRef.current = null;
    };
  }, [labels, data, chartKey, color, datasetLabel]);

  if (!labels.length) {
    return null;
  }

  return (
    <div className="ims-pdash-chartjs-area" style={{ height }}>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
}
