import { useEffect, useMemo, useRef } from "react";

/**
 * Anneau Chart.js — même base que FlexibleChart (indicateurs politique).
 */
export default function DashboardDoughnutChart({
  segments = [],
  centerValue,
  centerLabel = "",
  height = 280,
  cutout = "68%",
  showLegend = true,
}) {
  const canvasRef = useRef(null);
  const instRef = useRef(null);

  const active = useMemo(
    () => (segments || []).filter((s) => Number(s.value) > 0),
    [segments],
  );

  const chartKey = useMemo(
    () => active.map((s) => `${s.label}:${s.value}`).join("|"),
    [active],
  );

  useEffect(() => {
    if (!window.Chart || !canvasRef.current || active.length === 0) return;

    if (instRef.current) {
      instRef.current.destroy();
      instRef.current = null;
    }

    const ctx = canvasRef.current.getContext("2d");
    instRef.current = new window.Chart(ctx, {
      type: "doughnut",
      data: {
        labels: active.map((s) => s.label),
        datasets: [
          {
            data: active.map((s) => s.value),
            backgroundColor: active.map((s) => s.color),
            borderWidth: 2,
            borderColor: "#fff",
            hoverOffset: 8,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout,
        layout: { padding: 8 },
        plugins: {
          legend: showLegend
            ? {
                position: "bottom",
                align: "center",
                labels: {
                  usePointStyle: true,
                  pointStyle: "circle",
                  padding: 18,
                  boxWidth: 10,
                  boxHeight: 10,
                  font: { family: "Inter, sans-serif", size: 12, weight: "600" },
                  color: "#2d5a4a",
                },
              }
            : { display: false },
          tooltip: {
            backgroundColor: "rgba(2, 28, 21, 0.92)",
            titleFont: { family: "Inter, sans-serif", size: 12, weight: "600" },
            bodyFont: { family: "Inter, sans-serif", size: 12 },
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              label(context) {
                const sum = context.dataset.data.reduce((a, b) => a + b, 0);
                const v = context.parsed ?? 0;
                const p = sum ? Math.round((v / sum) * 1000) / 10 : 0;
                return ` ${v} saisie${v !== 1 ? "s" : ""} (${String(p).replace(".", ",")} %)`;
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
  }, [active, chartKey, cutout, showLegend]);

  if (active.length === 0) {
    return null;
  }

  return (
    <div className="ims-pdash-chartjs-donut-wrap" style={{ height }}>
      <div className="ims-pdash-chartjs-donut">
        <canvas ref={canvasRef} aria-hidden="true" />
        {centerValue != null ? (
          <div className="ims-pdash-chartjs-donut-center">
            <span className="ims-pdash-chartjs-donut-value">{centerValue}</span>
            {centerLabel ? (
              <span className="ims-pdash-chartjs-donut-label">{centerLabel}</span>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
