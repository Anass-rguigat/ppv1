import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, Globe, Link2, Loader2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { getPolitiqueArchiveEligibility } from "../../../../../../ims/phase1Api";
import Phase1ListPage, { AuthorCell } from "../_shared/Phase1ListPage";
import CncppListModeTabs from "../_shared/CncppListModeTabs";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canDeletePolitique, canViewCncppArchive } from "../../../../../../ims/access";
import { usePolitiquesPubliquesStore } from "./politiquesPubliquesStore";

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
  { key: "title", label: "Intitulé" },
  {
    key: "sourceLabel",
    label: "Source",
    render: (row) => (
      <span style={{ textTransform: "capitalize", color: "#475569", fontSize: 13 }}>{row.sourceLabel}</span>
    ),
  },
  {
    key: "author",
    label: "Créée par",
    render: (row) => <AuthorCell name={row.author} />,
  },
  { key: "department", label: "Département" },
  { key: "domain", label: "Domaine" },
  { key: "createdAt", label: "Date de création" },
  {
    key: "updatedAt",
    label: "Dernière mise à jour",
    render: (row) =>
      row.updatedAt ? row.updatedAt : <span style={{ color: "#94a3b8" }}>—</span>,
  },
];

const modalCss = `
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
        .cd-close {
          width: 34px; height: 34px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          background: #fff; color: #64748b; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
        }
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
        .cd-foot-single {
          justify-content: flex-end;
        }
        .cd-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 10px 18px; border-radius: 10px;
          font-size: 13px; font-weight: 600; cursor: pointer;
          border: 1px solid transparent;
        }
        .cd-btn-ghost { background: #fff; border-color: #e2e8f0; color: #475569; }
        .cd-btn-danger { background: #b91c1c; border-color: #b91c1c; color: #fff; }
        .cd-ul { margin: 10px 0 0 0; padding-left: 18px; color: #334155; font-size: 13.5px; line-height: 1.5; }
`;

function DeleteCheckingDialog({ row, onCancel }) {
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
      <style>{modalCss}</style>
      <button type="button" className="cd-backdrop" aria-label="Fermer" onClick={onCancel} />
      <div className="cd-panel" role="dialog" aria-modal="true" aria-busy="true" aria-labelledby="cd-check-title">
        <div className="cd-head">
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <Loader2 size={28} className="cd-spin" strokeWidth={2.2} style={{ color: "#0f766e" }} />
            <div>
              <h3 id="cd-check-title" className="cd-title">
                Vérification…
              </h3>
              <p className="cd-text">
                Contrôle des liens Phase 1 pour « {row.title ?? row.id} »…
              </p>
            </div>
          </div>
          <button type="button" className="cd-close" onClick={onCancel} aria-label="Fermer">
            <X size={18} strokeWidth={2} />
          </button>
        </div>
      </div>
      <style>{`
        .cd-spin { animation: cdspin 0.85s linear infinite; }
        @keyframes cdspin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

function ArchiveBlockedDialog({ row, kinds, onClose }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!row) return null;
  const list = Array.isArray(kinds) ? kinds.filter(Boolean) : [];

  return (
    <div className="cd-root" role="presentation">
      <style>{modalCss}</style>
      <button type="button" className="cd-backdrop" aria-label="Fermer" onClick={onClose} />

      <div className="cd-panel" role="dialog" aria-modal="true" aria-labelledby="cd-blocked-title">
        <div className="cd-head">
          <div style={{ display: "flex", gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                background: "#ffedd5",
                color: "#c2410c",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Link2 size={22} strokeWidth={2.2} />
            </div>
            <div>
              <h3 id="cd-blocked-title" className="cd-title">
                Suppression impossible
              </h3>
              <p className="cd-text">
                Cette politique publique est rattachée à des saisies Phase 1 de votre département, y compris lorsqu’elles
                sont uniquement supprimées logiquement (corbeille). Vous devez dissocier ou traiter ces saisies avant
                de pouvoir supprimer cette politique publique.
              </p>
              {list.length ? (
                <ul className="cd-ul">
                  {list.map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
          <button type="button" className="cd-close" onClick={onClose} aria-label="Fermer">
            <X size={18} strokeWidth={2} />
          </button>
        </div>
        <div className="cd-foot cd-foot-single">
          <button type="button" className="cd-btn cd-btn-ghost" onClick={onClose}>
            Retour
          </button>
        </div>
      </div>
    </div>
  );
}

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
      <style>{modalCss}</style>
      <button type="button" className="cd-backdrop" aria-label="Fermer" onClick={onCancel} />

      <div className="cd-panel" role="dialog" aria-modal="true" aria-labelledby="cd-title-pol">
        <div className="cd-head">
          <div style={{ display: "flex", gap: 14 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                background: "#fee2e2",
                color: "#b91c1c",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <AlertTriangle size={22} strokeWidth={2.2} />
            </div>
            <div>
              <h3 id="cd-title-pol" className="cd-title">
                Archiver cette politique publique ?
              </h3>
              <p className="cd-text">
                Elle sera retirée de la liste active et placée dans les archives. Vous pourrez la restaurer tant
                qu&apos;aucune autre fiche active ne porte la même référence canonique.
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
          <button type="button" className="cd-btn cd-btn-danger" onClick={() => onConfirm(row.dbId)}>
            <Trash2 size={15} strokeWidth={2.2} /> Archiver
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PolitiquesPubliquesListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const showArchiveTab = canViewCncppArchive(user);
  const canDelete = canDeletePolitique(user);
  const rows = usePolitiquesPubliquesStore((s) => s.rows);
  const loading = usePolitiquesPubliquesStore((s) => s.loading);
  const error = usePolitiquesPubliquesStore((s) => s.error);
  const fetchList = usePolitiquesPubliquesStore((s) => s.fetchList);
  const softDelete = usePolitiquesPubliquesStore((s) => s.softDelete);
  const restore = usePolitiquesPubliquesStore((s) => s.restore);

  const [listMode, setListMode] = useState("active");
  /** null | { phase:'checking', row } | { phase:'blocked', row, kinds } | { phase:'confirm', row } */
  const [deleteFlow, setDeleteFlow] = useState(null);

  useEffect(() => {
    fetchList(listMode === "archive");
  }, [listMode, fetchList]);

  useEffect(() => {
    if (!showArchiveTab && listMode === "archive") {
      setListMode("active");
    }
  }, [showArchiveTab, listMode]);

  const closeDeleteFlow = () => setDeleteFlow(null);

  const startDeleteForRow = async (row) => {
    setDeleteFlow({ phase: "checking", row });
    try {
      const r = await getPolitiqueArchiveEligibility(row.dbId);
      if (!r?.canArchive) {
        setDeleteFlow({
          phase: "blocked",
          row,
          kinds: Array.isArray(r?.assignmentKinds) ? r.assignmentKinds : [],
        });
        return;
      }
      setDeleteFlow({ phase: "confirm", row });
    } catch (e) {
      toast.error(e.message || "Vérification impossible");
      setDeleteFlow(null);
    }
  };

  const confirmArchive = async (dbId) => {
    try {
      await softDelete(dbId);
      if (showArchiveTab) {
        setListMode("archive");
        await fetchList(true);
        toast.success("Politique archivée — consultez l’onglet Archives pour la restaurer.");
      } else {
        await fetchList(false);
        toast.success(
          "Politique archivée. Un validateur pourra la restaurer depuis les archives."
        );
      }
    } catch (e) {
      toast.error(e.message || "Suppression impossible");
    } finally {
      setDeleteFlow(null);
    }
  };

  const restoreRow = async (row) => {
    try {
      await restore(row.dbId);
      setListMode("active");
      await fetchList(false);
    } catch (e) {
      toast.error(e.message || "Restauration impossible");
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
        title="Politiques publiques"
        subtitle="Fiches politique pour le cadrage (Phase 1). Pas de circuit validation / rejet — archive et édition libre pour les politiques actives."
        icon={Globe}
        accentColor="#0f766e"
        accentSoft="#ccfbf1"
        newPath={
          listMode === "archive" ? undefined : "/ims/cncpp/phase1/politiques-publiques/new"
        }
        columns={COLUMNS}
        statuses={[]}
        items={rows}
        countLabel="politiques"
        emptyHint={
          listMode === "archive"
            ? "Aucune politique archivée."
            : "Aucune politique. Cliquez sur « Nouvelle entrée » pour en créer une."
        }
        showStats={false}
        searchKeys={["id", "title", "author", "department", "domain"]}
        searchPlaceholder="Rechercher…"
        loading={loading}
        topSlot={
          <CncppListModeTabs
            mode={listMode}
            onChange={setListMode}
            activeLabel="Politiques actives"
          />
        }
        onViewRow={(row) =>
          navigate(
            `/ims/cncpp/phase1/politiques-publiques/${row.dbId}${listMode === "archive" ? "?archived=1" : ""}`
          )
        }
        onEditRow={
          listMode === "active" ? (row) => navigate(`/ims/cncpp/phase1/politiques-publiques/${row.dbId}/edit`) : undefined
        }
        onDeleteRow={
          listMode === "active" && canDelete ? (row) => startDeleteForRow(row) : undefined
        }
        onRestoreRow={listMode === "archive" && showArchiveTab ? restoreRow : undefined}
      />

      {deleteFlow?.phase === "checking" ? (
        <DeleteCheckingDialog row={deleteFlow.row} onCancel={closeDeleteFlow} />
      ) : null}
      {deleteFlow?.phase === "blocked" ? (
        <ArchiveBlockedDialog
          row={deleteFlow.row}
          kinds={deleteFlow.kinds}
          onClose={closeDeleteFlow}
        />
      ) : null}
      {deleteFlow?.phase === "confirm" ? (
        <ConfirmArchiveDialog
          row={deleteFlow.row}
          onCancel={closeDeleteFlow}
          onConfirm={confirmArchive}
        />
      ) : null}
    </>
  );
}
