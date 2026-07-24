import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, ChevronRight, Clock, AlertCircle } from "lucide-react";
import { apiFetch } from "./api";
import { getSocket } from "./socket";
import { useAuth } from "./AuthContext";
import { can, canOpenNotificationTarget, canUserSeeNotificationRow, notificationTargetPath } from "./access";
import { notificationObjectLabel } from "./notificationLabels";

function formatTime(dateStr) {
  if (!dateStr) return "À l'instant";
  const date = new Date(dateStr);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);
  
  if (diffInSeconds < 60) return "À l'instant";
  if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`;
  if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)} h`;
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

function targetLink() {
  return "/ims/notifications";
}

function getIcon() {
  return <AlertCircle size={18} />;
}

export default function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!can(user, "notifications:read")) return undefined;
    apiFetch("/notifications")
      .then((list) => {
        const raw = Array.isArray(list)
          ? list.map((n) => ({ ...n, is_read: !!n.is_read, is_resolved: !!n.is_resolved }))
          : [];
        setNotifications(raw.filter((n) => canUserSeeNotificationRow(user, n)));
      })
      .catch(() => {});
    
    const socket = getSocket();
    
    const onNew = (payload) =>
      setNotifications((prev) => {
        if (!canUserSeeNotificationRow(user, payload)) return prev;
        const rest = prev.filter((x) => x.id !== payload.id);
        return [{ ...payload, is_read: payload.is_read ?? false, is_resolved: payload.is_resolved ?? false }, ...rest];
      });
    
    const onRead = (payload) =>
      setNotifications((prev) =>
        prev.map((n) => (n.id === payload.id ? { ...n, is_read: true } : n))
      );
      
    const onResolved = (payload) =>
      setNotifications((prev) => prev.filter((n) => n.id !== payload.id));
      
    socket.on("new_notification", onNew);
    socket.on("notification_read", onRead);
    socket.on("notification_resolved", onResolved);
    
    return () => {
      socket.off("new_notification", onNew);
      socket.off("notification_read", onRead);
      socket.off("notification_resolved", onResolved);
    };
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const visible = notifications.filter((n) => !n.is_resolved);
  const unreadCount = visible.filter((n) => !n.is_read).length;

  if (!can(user, "notifications:read")) {
    return null;
  }

  return (
    <div className="gov-notification-wrapper" ref={dropdownRef}>
      <button 
        type="button" 
        className="gov-header-btn" 
        onClick={() => setOpen((v) => !v)}
        title="Notifications"
      >
        <Bell size={18} strokeWidth={2} />
        {unreadCount > 0 && <span className="gov-header-badge">{unreadCount}</span>}
      </button>

      {open && (
        <div className="gov-notification-dropdown">
          <div className="gov-notification-header">
            <span className="gov-notification-title">Notifications</span>
            {unreadCount > 0 && (
              <button 
                className="gov-notification-clear"
                onClick={async () => {
                  setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
                  try {
                    await apiFetch("/notifications/read-all", { method: "POST" });
                  } catch (e) {
                    // Fail silently
                  }
                }}
              >
                Marquer tout comme lu
              </button>
            )}
          </div>

          <div className="gov-notification-list">
            {visible.length === 0 ? (
              <div className="gov-notification-empty">
                <Bell size={40} className="gov-notification-empty-icon" />
                <p>Aucune notification</p>
              </div>
            ) : (
              visible.slice(0, 8).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  className={`gov-notification-item ${!n.is_read ? "unread" : ""}`}
                  onClick={async () => {
                    // Update locally for instant feedback
                    setNotifications((prev) =>
                      prev.map((notif) => (notif.id === n.id ? { ...notif, is_read: true } : notif))
                    );
                    try {
                      await apiFetch(`/notifications/${n.id}/read`, { method: "PATCH" });
                    } catch (e) {
                      // Fail silently
                    }
                    navigate(
                      canOpenNotificationTarget(user, n)
                        ? notificationTargetPath(n)
                        : "/ims/notifications",
                    );
                    setOpen(false);
                  }}
                >
                  <div className="gov-notification-icon-box">
                    {getIcon(n.entity_type)}
                  </div>
                  <div className="gov-notification-content">
                    <div className="gov-notification-text">{n.message}</div>
                    <div className="gov-notification-meta">
                      <Clock size={12} />
                      <span>{formatTime(n.created_at)}</span>
                      <span className="gov-notification-dot" />
                      <span>{n.object_label || notificationObjectLabel(n.entity_type, n.entity_id)}</span>
                      {n.actor_full_name || n.actor_username ? (
                        <>
                          <span className="gov-notification-dot" />
                          <span>{n.actor_full_name || n.actor_username}</span>
                        </>
                      ) : null}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="gov-notification-footer">
            <button 
              type="button" 
              className="gov-notification-all" 
              onClick={() => {
                navigate("/ims/notifications");
                setOpen(false);
              }}
            >
              Voir toutes les notifications
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
