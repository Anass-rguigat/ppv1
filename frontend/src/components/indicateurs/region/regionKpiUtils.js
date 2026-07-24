/** Normalise un KPI régional (chaîne legacy ou objet API { value, label, subtitle }). */
export function normalizeKpiCell(cell) {
  if (!cell) return null;
  if (typeof cell === "string") {
    const v = cell.trim();
    return v ? { value: v, label: "", subtitle: "" } : null;
  }
  if (typeof cell === "object" && cell.value != null && String(cell.value).trim()) {
    return {
      value: String(cell.value).trim(),
      label: cell.label || "",
      subtitle: cell.subtitle || cell.sub || "",
    };
  }
  return null;
}

/** Liste KPI flexible (API) ou conversion de l'ancien format { pib, chomage, … }. */
export function kpiListFromRegionEntry(kpis) {
  if (Array.isArray(kpis)) {
    return kpis.filter((k) => k && (k.value || k.value_display));
  }
  if (!kpis || typeof kpis !== "object") return [];
  const keys = [
    { key: "pib", label: "PIB régional", sub: "du PIB national", icon: "account_balance" },
    { key: "chomage", label: "Chômage", sub: "des jeunes 15–24", icon: "work" },
    { key: "scol", label: "Scolarisation sup.", sub: "enseignement supérieur", icon: "school" },
    { key: "amo", label: "Couverture AMO", sub: "assurance maladie", icon: "health_and_safety" },
  ];
  return keys
    .map(({ key, label, sub, icon }) => {
      const cell = normalizeKpiCell(kpis[key]);
      if (!cell) return null;
      return {
        label: cell.label || label,
        value: cell.value,
        sub: cell.subtitle || sub,
        icon,
      };
    })
    .filter(Boolean);
}

export function regionHasKpiStrip(kpis) {
  return kpiListFromRegionEntry(kpis).length > 0;
}
