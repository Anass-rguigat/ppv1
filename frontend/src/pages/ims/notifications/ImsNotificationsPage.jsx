import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Check, Shield } from "lucide-react";
import { apiFetch } from "../../../ims/api";
import { getSocket } from "../../../ims/socket";
import { useAuth } from "../../../ims/AuthContext";
import {
  can,
  canOpenNotificationTarget,
  canUserSeeNotificationRow,
  notificationTargetPath,
} from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import Phase1ListPage, { StatusBadge, TitleCell } from "../cncpp/phase1/activities/_shared/Phase1ListPage";
import NotificationListModeTabs from "./NotificationListModeTabs";
import {
  formatNotificationListRows,
  NOTIFICATION_STATUSES_PENDING,
  NOTIFICATION_STATUSES_RESOLVED,
} from "./notificationConfig";

const COLUMNS = [
  {
    key: "ref",
    label: "Référence",
    tdStyle: {
      color: "#64748b",
      fontFamily: "ui-monospace, Menlo, monospace",
      fontSize: 12,
    },
  },
  {
    key: "title",
    label: "Notification",
    render: (row) => <TitleCell title={row.title} sub={row.sub} />,
  },
  { key: "actor", label: "De" },
  { key: "createdAt", label: "Reçue le" },
  {
    key: "status",
    label: "Statut",
    render: (row, ctx) => <StatusBadge status={row.status} statuses={ctx.statuses} />,
  },
];

function normalizeRow(n) {
  return { ...n, is_read: !!n.is_read, is_resolved: !!n.is_resolved };
}

export default function ImsNotificationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [listMode, setListMode] = useState("pending");
  const [loading, setLoading] = useState(false);

  const showResolved = listMode === "resolved";

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const qs = showResolved ? "?resolved=all" : "";
      const data = await apiFetch(`/notifications${qs}`);
      const raw = Array.isArray(data) ? data.map(normalizeRow) : [];
      setRows(raw.filter((row) => canUserSeeNotificationRow(user, row)));
    } catch (e) {
      imsError(e);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [showResolved, user]);

  useEffect(() => {
    if (!can(user, "notifications:read")) return undefined;
    refresh();
  }, [refresh, user]);

  useEffect(() => {
    if (!can(user, "notifications:read")) return undefined;
    const socket = getSocket();

    const onNew = (payload) =>
      setRows((prev) => {
        if (!canUserSeeNotificationRow(user, payload)) return prev;
        if (!showResolved && payload.is_resolved) return prev;
        const rest = prev.filter((x) => x.id !== payload.id);
        return [normalizeRow(payload), ...rest];
      });

    const onRead = (payload) =>
      setRows((prev) =>
        prev.map((n) => (n.id === payload.id ? { ...n, is_read: payload.is_read ?? true } : n)),
      );

    const onResolved = (payload) =>
      setRows((prev) =>
        showResolved
          ? prev.map((n) => (n.id === payload.id ? { ...n, is_resolved: true } : n))
          : prev.filter((n) => n.id !== payload.id),
      );

    socket.on("new_notification", onNew);
    socket.on("notification_read", onRead);
    socket.on("notification_resolved", onResolved);

    return () => {
      socket.off("new_notification", onNew);
      socket.off("notification_read", onRead);
      socket.off("notification_resolved", onResolved);
    };
  }, [user, showResolved]);

  const listRows = useMemo(
    () => formatNotificationListRows(rows, { resolvedView: showResolved }),
    [rows, showResolved],
  );

  const statuses = showResolved ? NOTIFICATION_STATUSES_RESOLVED : NOTIFICATION_STATUSES_PENDING;
  const unreadCount = rows.filter((n) => !n.is_read && !n.is_resolved).length;

  const openNotification = async (row) => {
    const n = row._raw;
    if (!n.is_read) {
      setRows((prev) => prev.map((item) => (item.id === n.id ? { ...item, is_read: true } : item)));
      try {
        await apiFetch(`/notifications/${n.id}/read`, { method: "PATCH" });
      } catch {
        /* UX locale conservée */
      }
    }
    navigate(
      canOpenNotificationTarget(user, n) ? notificationTargetPath(n) : "/ims/notifications",
    );
  };

  const markAllAsRead = async () => {
    const unreadIds = rows.filter((r) => !r.is_read).map((r) => r.id);
    if (unreadIds.length === 0) return;

    setRows((prev) => prev.map((r) => ({ ...r, is_read: true })));
    try {
      await apiFetch("/notifications/read-all", { method: "POST" });
      imsSuccess("Toutes les notifications sont marquées comme lues.");
    } catch (e) {
      imsError(e);
      refresh();
    }
  };

  if (!can(user, "notifications:read")) {
    return (
      <div className="p1l-page">
        <div className="p1l-empty">
          <div className="p1l-empty-icon">
            <Shield size={22} />
          </div>
          <p className="p1l-empty-title">Accès restreint</p>
          <p className="p1l-empty-text">Vous ne pouvez pas consulter les notifications.</p>
        </div>
      </div>
    );
  }

  return (
    <Phase1ListPage
      title="Notifications"
      subtitle="Validations CNCPP en attente dans votre périmètre (validateur / administrateur)."
      icon={Bell}
      accentColor="#b45309"
      accentSoft="#fef3c7"
      backToPath="/ims/dashboard"
      columns={COLUMNS}
      statuses={statuses}
      items={listRows}
      countLabel="notifications"
      searchKeys={["ref", "title", "sub", "actor"]}
      searchPlaceholder="Rechercher par référence, dossier, message, auteur…"
      emptyHint={
        showResolved
          ? "Aucune notification traitée pour le moment."
          : "Vous êtes à jour — aucune notification en attente."
      }
      loading={loading}
      onViewRow={openNotification}
      getRowKey={(row) => row.id}
      topSlot={
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 4,
          }}
        >
          <NotificationListModeTabs
            mode={listMode}
            onChange={setListMode}
            unreadCount={unreadCount}
          />
          {!showResolved && unreadCount > 0 ? (
            <button type="button" className="p1l-btn p1l-btn-primary" onClick={markAllAsRead}>
              <Check size={15} strokeWidth={2.5} />
              Tout marquer comme lu
            </button>
          ) : null}
        </div>
      }
    />
  );
}
