export const DEPARTMENT_STATUSES = [
  { id: "active", label: "Actif", color: "#059669", bg: "#d1fae5" },
  { id: "archived", label: "Archivé", color: "#64748b", bg: "#f1f5f9" },
];

export function formatDepartmentListRows(departments) {
  return (departments || []).map((d) => ({
    id: String(d.id),
    ref: `DEPT-${d.id}`,
    title: d.abbr || d.name,
    sub: d.is_archived
      ? "Retiré du référentiel actif"
      : d.abbr && d.name
        ? d.name
        : "Référentiel actif",
    status: d.is_archived ? "archived" : "active",
    createdAt: d.created_at
      ? new Date(d.created_at).toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "—",
    archivedAt: d.archived_at
      ? new Date(d.archived_at).toLocaleDateString("fr-FR", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "—",
    _raw: d,
  }));
}

export function formatTs(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString("fr-FR", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}
