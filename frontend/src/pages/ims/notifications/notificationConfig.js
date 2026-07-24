import { notificationObjectLabel } from "../../../ims/notificationLabels";
import { formatTs } from "../administration/_shared/userAdminConfig";

export const NOTIFICATION_STATUSES_PENDING = [
  { id: "unread", label: "Non lue", color: "#b45309", bg: "#fef3c7" },
  { id: "read", label: "Lue", color: "#64748b", bg: "#f1f5f9" },
];

export const NOTIFICATION_STATUSES_RESOLVED = [
  { id: "resolved", label: "Traitée", color: "#1d4ed8", bg: "#dbeafe" },
];

export function formatNotificationListRows(notifications, { resolvedView = false } = {}) {
  return (notifications || []).map((n) => {
    const objectLabel =
      n.object_label || notificationObjectLabel(n.entity_type, n.entity_id);
    const status =
      resolvedView || n.is_resolved ? "resolved" : n.is_read ? "read" : "unread";

    return {
      id: String(n.id),
      ref: `NOT-${n.id}`,
      title: objectLabel,
      sub: n.message,
      actor: n.actor_full_name || n.actor_username || "—",
      createdAt: formatTs(n.created_at),
      status,
      _raw: n,
    };
  });
}
