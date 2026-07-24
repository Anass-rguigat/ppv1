/**
 * Axes Chart.js : noms des grandeurs (Y) et catégories (X) depuis l'API admin (xAxisLabel / yAxisLabel).
 * Les chiffres sur les axes = valeurs des points saisis en admin (labels = X, value_numeric = Y).
 */

export function axisTitleConfig(label, axis = "y") {
  const text = String(label || "").trim();
  if (!text) return { display: false };
  return {
    display: true,
    text,
    color: "#1a1a1a",
    font: {
      size: 12,
      weight: "500",
      family: "'Sora', 'Segoe UI', system-ui, sans-serif",
    },
    padding: axis === "y" ? { top: 4, bottom: 12 } : { top: 10, bottom: 0 },
  };
}

export function axisTooltipCallbacks(meta) {
  const xName = (meta?.xAxisLabel || "").trim() || "Catégorie";
  const yName = (meta?.yAxisLabel || "").trim() || "Valeur";
  return {
    title: (items) => {
      const item = items[0];
      if (!item) return "";
      return `${xName} : ${item.label}`;
    },
    label: (ctx) => {
      const v = ctx.parsed?.y ?? ctx.parsed ?? ctx.raw;
      return `${yName} : ${v}`;
    },
  };
}

/** @param {object} meta chart*Meta depuis l'API */
export function buildCartesianScales(meta, { isNarrow = false, xMaxRotation = 0 } = {}) {
  return {
    y: {
      title: axisTitleConfig(meta?.yAxisLabel, "y"),
      grid: { color: "#E8EEEC", drawBorder: false },
      border: { display: false },
      ticks: {
        font: { size: isNarrow ? 10 : 11 },
        color: "#1a1a1a",
        maxTicksLimit: 7,
        padding: 8,
      },
    },
    x: {
      title: axisTitleConfig(meta?.xAxisLabel, "x"),
      grid: { display: false },
      border: { display: false },
      ticks: {
        font: { size: isNarrow ? 10 : 11 },
        color: "#1a1a1a",
        maxRotation: isNarrow ? 0 : xMaxRotation,
        autoSkip: true,
        padding: 6,
      },
    },
  };
}

export function buildCartesianChartOptions(meta, opts = {}) {
  const { isNarrow = false, xMaxRotation = 0 } = opts;
  return {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: { top: 8, right: 12, bottom: 4, left: 8 },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        enabled: true,
        backgroundColor: "#fff",
        titleColor: "#0D1F1A",
        bodyColor: "#3A524A",
        borderColor: "#DFE8E5",
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10,
        displayColors: false,
        callbacks: axisTooltipCallbacks(meta),
      },
    },
    scales: buildCartesianScales(meta, { isNarrow, xMaxRotation }),
  };
}

/** Métadonnées axes avec repli si admin vide (évite graphique sans nom d'axe). */
export function resolveChartMeta(meta, fallbacks = {}) {
  const m = meta || {};
  return {
    ...m,
    xAxisLabel: (m.xAxisLabel || fallbacks.xAxisLabel || "").trim(),
    yAxisLabel: (m.yAxisLabel || fallbacks.yAxisLabel || "").trim(),
    legendLabel: (m.legendLabel || fallbacks.legendLabel || "").trim(),
  };
}
