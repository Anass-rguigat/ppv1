/** Types de graphiques — champs admin / rendu public selon le type (Chart.js). */
export const CHART_TYPES = [
  { id: "line", label: "Courbe (ligne)", hasX: true, hasY: true, chartJs: "line" },
  { id: "bar", label: "Barres verticales", hasX: true, hasY: true, chartJs: "bar" },
  { id: "horizontalBar", label: "Barres horizontales", hasX: true, hasY: true, chartJs: "bar", indexAxis: "y" },
  { id: "scatter", label: "Nuage de points", hasX: true, hasY: true, chartJs: "scatter" },
  { id: "doughnut", label: "Anneau (donut)", hasX: false, hasY: false, chartJs: "doughnut" },
  { id: "pie", label: "Camembert", hasX: false, hasY: false, chartJs: "pie" },
  { id: "polarArea", label: "Aire polaire", hasX: false, hasY: false, chartJs: "polarArea" },
];

export function chartTypeDef(id) {
  return CHART_TYPES.find((t) => t.id === id) || CHART_TYPES[0];
}

/** Coordonnées scatter : libellé numérique → X, sinon index. */
export function scatterPointsFromSeries(labels, data) {
  return (labels || []).map((lab, i) => {
    const raw = String(lab).trim().replace(",", ".");
    const n = parseFloat(raw);
    return { x: Number.isFinite(n) ? n : i + 1, y: Number(data[i]) || 0 };
  });
}

export function emptyIndicator(chartType = "line") {
  const def = chartTypeDef(chartType);
  return {
    chart_type: chartType,
    title: "",
    description: "",
    x_unit: def.hasX ? "" : "",
    y_unit: def.hasY ? "" : "",
    color_hex: "#006C52",
    sort_order: 0,
    points: [{ label: "", value_numeric: 0, sort_order: 0 }],
  };
}

export function emptyKpi() {
  return {
    label: "",
    value_display: "",
    subtitle: "",
    icon_key: "insights",
    sort_order: 0,
    is_year_variable: false,
    year_values: [],
  };
}

export function emptyKpiYearValue(year = "") {
  return { year, reference_year_id: null, value_display: "", subtitle: "" };
}

export function emptyStrategy() {
  return { label: "", value_display: "", subtitle: "", sort_order: 0 };
}

export function emptyPolicyDocument() {
  return {
    source_type: "link",
    title: "",
    subtitle: "",
    url: "",
    file_path: "",
    file_name: "",
    type_label: "",
    icon_key: "description",
  };
}
