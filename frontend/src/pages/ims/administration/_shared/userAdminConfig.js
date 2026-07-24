import { roleLabelFr } from "../../../../ims/auditLogPresentation";

export const USER_STATUSES = [
  { id: "active", label: "Actif", color: "#059669", bg: "#d1fae5" },
  { id: "inactive", label: "Désactivé", color: "#64748b", bg: "#f1f5f9" },
];

export function formatUserListRows(users) {
  return (users || []).map((u) => ({
    id: String(u.id),
    ref: `USR-${u.id}`,
    title: u.full_name || u.username,
    sub: u.email,
    author: u.full_name || u.username,
    department: u.department_abbr || u.department_name || "—",
    roleLabel: roleLabelFr(u.role) || u.role,
    status: u.is_active ? "active" : "inactive",
    _raw: u,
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
