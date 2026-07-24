/** Libellé court département / ministère (abrégé) pour en-têtes et listes. */
export function departmentShortLabel(entity) {
  if (!entity) return "";
  return (
    String(entity.department_abbr ?? entity.abbr ?? "").trim() ||
    String(entity.department_name ?? entity.name ?? "").trim()
  );
}

/** Libellé complet (nom officiel). */
export function departmentFullLabel(entity) {
  if (!entity) return "";
  return String(entity.department_name ?? entity.name ?? "").trim();
}
