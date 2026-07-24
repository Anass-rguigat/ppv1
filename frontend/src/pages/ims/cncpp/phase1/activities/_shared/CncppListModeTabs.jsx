import { Archive, List } from "lucide-react";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canViewCncppArchive } from "../../../../../../ims/access";

/**
 * Onglets actif / archives — visible uniquement pour validateur et admin.
 * Le créateur peut supprimer mais ne voit pas la corbeille.
 */
export default function CncppListModeTabs({
  mode,
  onChange,
  activeLabel = "Liste active",
  archiveLabel = "Archives",
}) {
  const { user } = useAuth();
  const showArchive = canViewCncppArchive(user);

  if (!showArchive) {
    return null;
  }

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
      `}</style>
      <button type="button" className={mode === "active" ? "is-on" : ""} onClick={() => onChange("active")}>
        <List size={16} strokeWidth={2.2} />
        {activeLabel}
      </button>
      <button type="button" className={mode === "archive" ? "is-on" : ""} onClick={() => onChange("archive")}>
        <Archive size={16} strokeWidth={2.2} />
        {archiveLabel}
      </button>
    </div>
  );
}
