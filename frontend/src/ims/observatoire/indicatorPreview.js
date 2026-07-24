/** Convertit un indicateur admin (points) vers le format FlexibleChart / portail public. */

export function adminIndicatorToPreview(ind) {
  if (!ind) return null;

  const points = (ind.points || []).filter(
    (p) =>
      String(p.label || "").trim() ||
      (p.value_numeric !== "" && p.value_numeric != null && !Number.isNaN(Number(p.value_numeric))),
  );

  const labels = points.map((p) => String(p.label || "").trim() || "—");
  const data = points.map((p) => Number(p.value_numeric) || 0);

  return {
    title: ind.title?.trim() || "Indicateur sans titre",
    description: ind.description?.trim() || ind.subtitle?.trim() || "",
    chartType: ind.chart_type || "line",
    labels,
    data,
    color: ind.color_hex || ind.color || "#006C52",
    xAxisLabel: ind.x_unit || ind.x_axis_label || "",
    yAxisLabel: ind.y_unit || ind.y_axis_label || "",
  };
}

export function adminIndicatorPreviewReady(ind) {
  const preview = adminIndicatorToPreview(ind);
  if (!preview?.labels?.length) return false;
  return preview.labels.some((lab, i) => lab !== "—" || preview.data[i] !== 0);
}
