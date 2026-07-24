import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, GitMerge, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import Phase1ListPage, {
  AuthorCell,
  StatusBadge,
} from "../_shared/Phase1ListPage";
import CncppListModeTabs from "../_shared/CncppListModeTabs";
import { notifyAfterCncppDelete, useCncppArchiveGuard } from "../_shared/cncppArchiveListBehavior";
import { useInterdependancesStore } from "./interdependancesStore";
import { STATUSES } from "./mockData";
import { getPhase1Submission } from "../../../../../../ims/phase1Api";
import { downloadPhase1DetailPdf } from "../../../../../../ims/phase1Pdf";

const COLUMNS = [
  {
    key: "id",
    label: "Référence",
    tdStyle: {
      color: "#64748b",
      fontFamily: "ui-monospace, Menlo, monospace",
      fontSize: 12,
    },
  },
  { key: "title", label: "Politique publique" },
  {
    key: "author",
    label: "Saisie par",
    render: (row) => <AuthorCell name={row.author} />,
  },
  { key: "department", label: "Département" },
  {
    key: "status",
    label: "Statut",
    render: (row, ctx) => <StatusBadge status={row.status} statuses={ctx.statuses} />,
  },
  { key: "createdAt", label: "Date de création" },
  {
    key: "updatedAt",
    label: "Date de mise à jour",
    render: (row) =>
      row.updatedAt ? (
        row.updatedAt
      ) : (
        <span style={{ color: "#94a3b8" }}>—</span>
      ),
  },
];

function ConfirmDeleteDialog({ row, onCancel, onConfirm }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  if (!row) return null;

  return (
    <div className="cd-root" role="presentation">
      <style>{`
        .cd-root {
          position: fixed; inset: 0; z-index: 2000;
          display: flex; align-items: center; justify-content: center;
          padding: 20px;
        }
        .cd-backdrop {
          position: absolute; inset: 0;
          background: rgba(15, 23, 42, 0.45);
          border: none; cursor: pointer;
        }
        .cd-panel {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 460px;
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          font-family: 'Inter', system-ui, sans-serif;
          overflow: hidden;
        }
        .cd-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
          padding: 20px 22px 0;
        }
        .cd-icon {
          width: 44px; height: 44px;
          border-radius: 50%;
          background: #fee2e2;
          color: #b91c1c;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .cd-close {
          width: 34px; height: 34px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          background: #fff; color: #64748b; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
        }
        .cd-close:hover { background: #f8fafc; color: #0f172a; }

        .cd-title {
          margin: 0 0 6px 0;
          font-size: 17px;
          font-weight: 800;
          color: #0f172a;
        }
        .cd-text {
          font-size: 13.5px;
          color: #475569;
          line-height: 1.55;
          margin: 0;
        }
        .cd-foot {
          padding: 18px 22px 18px;
          margin-top: 18px;
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          background: #fafafa;
          border-top: 1px solid #f1f5f9;
        }
        .cd-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 10px 18px; border-radius: 10px;
          font-size: 13px; font-weight: 600; cursor: pointer;
          border: 1px solid transparent;
        }
        .cd-btn-ghost { background: #fff; border-color: #e2e8f0; color: #475569; }
        .cd-btn-ghost:hover { background: #f8fafc; color: #0f172a; }
        .cd-btn-danger { background: #b91c1c; border-color: #b91c1c; color: #fff; }
        .cd-btn-danger:hover { background: #991b1b; }
      `}</style>

      <button type="button" className="cd-backdrop" aria-label="Fermer" onClick={onCancel} />

      <div
        className="cd-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cd-title"
      >
        <div className="cd-head">
          <div style={{ display: "flex", gap: 14 }}>
            <div className="cd-icon">
              <AlertTriangle size={22} strokeWidth={2.2} />
            </div>
            <div>
              <h3 id="cd-title" className="cd-title">
                Supprimer cette saisie ?
              </h3>
              <p className="cd-text">
                L&apos;entrée sera retirée de la liste active et placée dans les archives.
              </p>
            </div>
          </div>
          <button type="button" className="cd-close" onClick={onCancel} aria-label="Fermer">
            <X size={18} strokeWidth={2} />
          </button>
        </div>
        <div className="cd-foot">
          <button type="button" className="cd-btn cd-btn-ghost" onClick={onCancel}>
            Retour
          </button>
          <button type="button" className="cd-btn cd-btn-danger" onClick={() => onConfirm(row.id)}>
            <Trash2 size={15} strokeWidth={2.2} /> Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

export default function InterdependancesListPage() {
  const navigate = useNavigate();
  const rows = useInterdependancesStore((s) => s.rows);
  const loading = useInterdependancesStore((s) => s.loading);
  const error = useInterdependancesStore((s) => s.error);
  const fetchList = useInterdependancesStore((s) => s.fetchList);
  const softDelete = useInterdependancesStore((s) => s.softDelete);
  const restore = useInterdependancesStore((s) => s.restore);

  const [listMode, setListMode] = useState("active");
  const { showArchiveTab } = useCncppArchiveGuard(listMode, setListMode);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const pendingRow = pendingDeleteId
    ? rows.find((r) => r.id === pendingDeleteId) || null
    : null;

  useEffect(() => {
    fetchList(listMode === "archive");
  }, [listMode, fetchList]);

  const confirmDelete = async (id) => {
    try {
      await softDelete(id);
      await notifyAfterCncppDelete({ showArchiveTab, setListMode, fetchList });
    } finally {
      setPendingDeleteId(null);
    }
  };

  const restoreRow = async (row) => {
    try {
      await restore(row.id);
      setListMode("active");
      await fetchList(false);
    } catch (e) {
      toast.error(e.message || "Restauration impossible");
    }
  };

  const downloadRow = async (row) => {
    try {
      const detail = await getPhase1Submission("interdependances", row.id);
      await downloadPhase1DetailPdf("interdependances", detail);
    } catch (e) {
      toast.error(e.message || "Téléchargement impossible");
    }
  };

  return (
    <>
      {error ? (
        <div
          style={{
            margin: "12px 0",
            padding: "12px 16px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: 10,
            color: "#991b1b",
            fontSize: 13,
          }}
        >
          {error} (vérifiez que l&apos;API est démarrée et que vous êtes connecté)
        </div>
      ) : null}

      <Phase1ListPage
        title="Interdépendances saisies"
        subtitle="Liste d'interdépendances"
        icon={GitMerge}
        accentColor="#15803d"
        accentSoft="#dcfce7"
        newPath="/ims/cncpp/phase1/interdependances"
        columns={COLUMNS}
        statuses={STATUSES}
        items={rows}
        countLabel="interdépendances"
        emptyHint={
          listMode === "archive"
            ? "Aucune saisie supprimée."
            : "Aucune saisie active. Créez-en une depuis la cartographie."
        }
        showStats={false}
        searchKeys={["id", "author", "department", "title"]}
        searchPlaceholder="Rechercher par référence, politique publique, auteur ou département…"
        loading={loading}
        topSlot={
          <CncppListModeTabs mode={listMode} onChange={setListMode} activeLabel="Saisies actives" />
        }
        onViewRow={(row) => navigate(`/ims/cncpp/phase1/interdependances/${row.id}`)}
        onEditRow={listMode === "active" ? (row) => navigate(`/ims/cncpp/phase1/interdependances/${row.id}?edit=1`) : undefined}
        onDeleteRow={listMode === "active" ? (row) => setPendingDeleteId(row.id) : undefined}
        onRestoreRow={listMode === "archive" && showArchiveTab ? restoreRow : undefined}
        onDownloadRow={listMode === "active" ? downloadRow : undefined}
      />

      {pendingRow ? (
        <ConfirmDeleteDialog
          row={pendingRow}
          onCancel={() => setPendingDeleteId(null)}
          onConfirm={confirmDelete}
        />
      ) : null}
    </>
  );
}
