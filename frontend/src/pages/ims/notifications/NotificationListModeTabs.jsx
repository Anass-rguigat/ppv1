import { Bell, CheckCircle2 } from "lucide-react";

export default function NotificationListModeTabs({
  mode,
  onChange,
  unreadCount = 0,
}) {
  return (
    <div className="p1l-archive-tabs" style={{ display: "flex", gap: 10, marginBottom: 4, flexWrap: "wrap" }}>
      <style>{`
        .p1l-archive-tabs button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          border-radius: 10px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          border: 1px solid #e2e8f0;
          background: #fff;
          color: #475569;
        }
        .p1l-archive-tabs button.is-on {
          background: #ecfdf5;
          border-color: #a7f3d0;
          color: #064e3b;
        }
        .p1l-archive-tabs .p1l-tab-count {
          background: rgba(15, 23, 42, 0.08);
          padding: 1px 7px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 700;
        }
        .p1l-archive-tabs button.is-on .p1l-tab-count {
          background: rgba(6, 78, 59, 0.12);
        }
      `}</style>
      <button
        type="button"
        className={mode === "pending" ? "is-on" : ""}
        onClick={() => onChange("pending")}
      >
        <Bell size={16} strokeWidth={2.2} />
        En attente
        {unreadCount > 0 ? <span className="p1l-tab-count">{unreadCount}</span> : null}
      </button>
      <button
        type="button"
        className={mode === "resolved" ? "is-on" : ""}
        onClick={() => onChange("resolved")}
      >
        <CheckCircle2 size={16} strokeWidth={2.2} />
        Traitées
      </button>
    </div>
  );
}
