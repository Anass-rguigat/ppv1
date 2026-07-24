/** Règle portail public : région sélectionnable si ≥1 KPI avec valeur ou ≥1 graphique avec points. */

export function regionalKpiHasContent(k) {
  if (!k?.label?.trim()) return false;
  if (k.is_year_variable) {
    return (k.year_values || []).some((y) => String(y.value_display || "").trim());
  }
  return String(k.value_display || k.value || "").trim();
}

export function regionalIndicatorHasContent(ind) {
  return (ind.points || []).some(
    (p) => p.label && p.value_numeric !== "" && p.value_numeric != null,
  );
}

export function filterRegionalKpisForSave(byRegion) {
  const out = {};
  for (const [rid, items] of Object.entries(byRegion || {})) {
    const filtered = (items || []).filter(regionalKpiHasContent);
    if (filtered.length) out[rid] = filtered;
  }
  return out;
}

export function filterRegionalIndicatorsForSave(byRegion) {
  const out = {};
  for (const [rid, items] of Object.entries(byRegion || {})) {
    const filtered = (items || []).filter(regionalIndicatorHasContent);
    if (filtered.length) out[rid] = filtered;
  }
  return out;
}

export function portalSelectableMapKeys(enabledKeys, byMapKey, regionalKpis, regionalIndicators) {
  return (enabledKeys || []).filter((mk) => {
    const rid = String(byMapKey[mk]?.id ?? "");
    if (!rid) return false;
    const kpis = regionalKpis[rid] || [];
    const inds = regionalIndicators[rid] || [];
    return kpis.some(regionalKpiHasContent) || inds.some(regionalIndicatorHasContent);
  });
}
