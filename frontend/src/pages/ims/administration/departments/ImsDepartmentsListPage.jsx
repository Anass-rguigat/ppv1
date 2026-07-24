import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, Building2, Shield, Trash2, X } from "lucide-react";
import { apiFetch } from "../../../../ims/api";
import { useAuth } from "../../../../ims/AuthContext";
import { can } from "../../../../ims/access";
import { imsError, imsSuccess } from "../../../../ims/notify";
import Phase1ListPage, { StatusBadge, TitleCell } from "../../cncpp/phase1/activities/_shared/Phase1ListPage";
import DepartmentListModeTabs from "../_shared/DepartmentListModeTabs";
import {
  DEPARTMENT_STATUSES,
  formatDepartmentListRows,
} from "../_shared/departmentAdminConfig";

const COLUMNS_ACTIVE = [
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
    label: "Département",
    render: (row) => <TitleCell title={row.title} sub={`ID interne ${row._raw.id}`} />,
  },
  {
    key: "status",
    label: "Statut",
    render: (row, ctx) => <StatusBadge status={row.status} statuses={ctx.statuses} />,
  },
  { key: "createdAt", label: "Date de création" },
];

const COLUMNS_ARCHIVE = [
  ...COLUMNS_ACTIVE.slice(0, 3),
  { key: "archivedAt", label: "Retiré le" },
];

function ConfirmArchiveDialog({ row, onCancel, onConfirm }) {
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
          position: relative; z-index: 1;
          width: 100%; max-width: 460px;
          background: #ffffff;
          border-radius: 16px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
          font-family: 'Inter', system-ui, sans-serif;
          overflow: hidden;
        }
        .cd-head {
          display: flex; align-items: flex-start; justify-content: space-between;
          gap: 16px; padding: 20px 22px 0;
        }
        .cd-icon {
          width: 44px; height: 44px; border-radius: 50%;
          background: #fee2e2; color: #b91c1c;
          display: flex; align-items: center; justify-content: center;
        }
        .cd-close {
          width: 34px; height: 34px; border-radius: 10px;
          border: 1px solid #e2e8f0; background: #fff; color: #64748b;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
        }
        .cd-title { margin: 0 0 6px; font-size: 17px; font-weight: 800; color: #0f172a; }
        .cd-text { font-size: 13.5px; color: #475569; line-height: 1.55; margin: 0; }
        .cd-foot {
          padding: 18px 22px; margin-top: 18px;
          display: flex; justify-content: flex-end; gap: 10px;
          background: #fafafa; border-top: 1px solid #f1f5f9;
        }
        .cd-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 10px 18px; border-radius: 10px;
          font-size: 13px; font-weight: 600; cursor: pointer;
          border: 1px solid transparent;
        }
        .cd-btn-ghost { background: #fff; border-color: #e2e8f0; color: #475569; }
        .cd-btn-danger { background: #b91c1c; border-color: #b91c1c; color: #fff; }
      `}</style>
      <button type="button" className="cd-backdrop" aria-label="Fermer" onClick={onCancel} />
      <div className="cd-panel" role="dialog" aria-modal="true">
        <div className="cd-head">
          <div style={{ display: "flex", gap: 14 }}>
            <div className="cd-icon">
              <AlertTriangle size={22} />
            </div>
            <div>
              <h3 className="cd-title">Retirer ce département du référentiel actif ?</h3>
              <p className="cd-text">
                « <strong>{row.title}</strong> » sera placé dans les archives. Vous pourrez le
                restaurer depuis l&apos;onglet Archives.
              </p>
            </div>
          </div>
          <button type="button" className="cd-close" onClick={onCancel} aria-label="Fermer">
            <X size={18} />
          </button>
        </div>
        <div className="cd-foot">
          <button type="button" className="cd-btn cd-btn-ghost" onClick={onCancel}>
            Annuler
          </button>
          <button type="button" className="cd-btn cd-btn-danger" onClick={() => onConfirm(row)}>
            <Trash2 size={15} /> Retirer du référentiel
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ImsDepartmentsListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialMode = searchParams.get("mode") === "archive" ? "archive" : "active";
  const [listMode, setListMode] = useState(initialMode);

  const setListModeAndUrl = (mode) => {
    setListMode(mode);
    if (mode === "archive") {
      setSearchParams({ mode: "archive" }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pendingArchive, setPendingArchive] = useState(null);

  const fetchList = useCallback(async (archived) => {
    setLoading(true);
    try {
      const qs = archived ? "?only_archived=1" : "";
      const data = await apiFetch(`/departments${qs}`);
      setRows(formatDepartmentListRows(data));
    } catch (e) {
      imsError(e);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!can(user, "departments:read")) return;
    fetchList(listMode === "archive");
  }, [fetchList, listMode, user]);

  const archiveDepartment = async (row) => {
    try {
      await apiFetch(`/departments/${row._raw.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_archived: true }),
      });
      imsSuccess("Département archivé.");
      setListModeAndUrl("archive");
      await fetchList(true);
    } catch (e) {
      imsError(e);
    } finally {
      setPendingArchive(null);
    }
  };

  const restoreDepartment = async (row) => {
    try {
      await apiFetch(`/departments/${row._raw.id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_archived: false }),
      });
      imsSuccess("Département restauré.");
      setListModeAndUrl("active");
      await fetchList(false);
    } catch (e) {
      imsError(e);
    }
  };

  const columns = useMemo(
    () => (listMode === "archive" ? COLUMNS_ARCHIVE : COLUMNS_ACTIVE),
    [listMode],
  );

  if (!can(user, "departments:read")) {
    return (
      <div className="p1l-page">
        <div className="p1l-empty">
          <Shield size={22} />
          <p className="p1l-empty-title">Accès restreint</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Phase1ListPage
        title="Référentiel des départements"
        subtitle="Structures organisationnelles pour l'affectation des utilisateurs et le périmètre CNCPP."
        icon={Building2}
        accentColor="#0d9488"
        accentSoft="#ccfbf1"
        backToPath="/ims/dashboard"
        newPath={listMode === "active" && can(user, "departments:create") ? "/ims/departments/new" : undefined}
        columns={columns}
        statuses={DEPARTMENT_STATUSES}
        items={rows}
        countLabel="départements"
        searchKeys={["ref", "title", "sub"]}
        searchPlaceholder="Rechercher par référence ou nom de département…"
        emptyHint={
          listMode === "archive"
            ? "Aucun département archivé."
            : "Aucun département actif. Créez-en un nouveau."
        }
        showStats={false}
        loading={loading}
        topSlot={
          <DepartmentListModeTabs mode={listMode} onChange={setListModeAndUrl} />
        }
        onViewRow={(row) => navigate(`/ims/departments/${row._raw.id}`)}
        onEditRow={
          can(user, "departments:update")
            ? (row) => navigate(`/ims/departments/${row._raw.id}/edit`)
            : undefined
        }
        onDeleteRow={
          listMode === "active" && can(user, "departments:update")
            ? (row) => setPendingArchive(row)
            : undefined
        }
        onRestoreRow={
          listMode === "archive" && can(user, "departments:update")
            ? restoreDepartment
            : undefined
        }
        getRowKey={(row) => row.id}
      />

      {pendingArchive ? (
        <ConfirmArchiveDialog
          row={pendingArchive}
          onCancel={() => setPendingArchive(null)}
          onConfirm={archiveDepartment}
        />
      ) : null}
    </>
  );
}
