import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Search,
  ArchiveRestore,
  Calendar,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { apiFetch } from "../../../ims/api";
import { useAuth } from "../../../ims/AuthContext";
import { can } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { getPaginationItems } from "../../../ims/paginationRange";

export default function ImsArchiveDepartmentsPage() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [restoringId, setRestoringId] = useState(null);
  const pageSize = 5;

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setRows(await apiFetch("/departments?only_archived=1"));
    } catch (e) {
      imsError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const filteredRows = useMemo(() => {
    const search = searchTerm.toLowerCase();
    return rows.filter(r => r.name?.toLowerCase().includes(search));
  }, [rows, searchTerm]);

  // Reset to first page on search
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const totalPages = Math.ceil(filteredRows.length / pageSize) || 1;
  const pageItems = useMemo(
    () => getPaginationItems(currentPage, totalPages),
    [currentPage, totalPages],
  );
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, currentPage]);

  const restoreDepartment = async (id) => {
    setRestoringId(id);
    try {
      await apiFetch(`/departments/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_archived: false }),
      });
      imsSuccess("Département réintégré au référentiel actif.");
      await refresh();
    } catch (e) {
      imsError(e);
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="gov-table-card">
      <div className="gov-data-toolbar" style={{ border: 'none', background: 'transparent', padding: '20px' }}>
        <div className="gov-search-box">
          <Search size={18} />
          <input
            type="text"
            className="gov-search-input"
            placeholder="Rechercher dans les archives..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="gov-table-wrapper">
        <table className="gov-table-premium">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom du Département</th>
              <th style={{ textAlign: "center" }}>Retiré le</th>
              <th style={{ textAlign: "right" }}>Gestion</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="gov-table-empty">Chargement des archives...</td>
              </tr>
            ) : paginatedRows.length === 0 ? (
              <tr>
                <td colSpan="4" className="gov-table-empty">
                  {searchTerm ? "Aucun archivage correspondant." : "Aucun département archivé."}
                </td>
              </tr>
            ) : (
              paginatedRows.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--gov-text-400)' }}>#{r.id}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                       <Building2 size={16} color="var(--gov-text-400)" />
                       <span style={{ fontWeight: 600 }}>{r.name}</span>
                    </div>
                  </td>
                  <td style={{ textAlign: "center" }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.85rem', color: 'var(--gov-text-600)' }}>
                      <Calendar size={14} />
                      {r.archived_at ? new Date(r.archived_at).toLocaleDateString("fr-FR") : "—"}
                    </div>
                  </td>
                  <td>
                    <div className="gov-actions-cell" style={{ justifyContent: "flex-end", flexWrap: "wrap", gap: 8 }}>
                      {can(user, "departments:update") ? (
                        <Link
                          className="gov-btn-premium secondary"
                          to={`/ims/departments/${r.id}/edit`}
                          style={{ height: 36, padding: "0 14px", fontSize: "0.8rem" }}
                        >
                          Modifier
                        </Link>
                      ) : null}
                      {can(user, "departments:status") ? (
                        <button
                          type="button"
                          className="gov-btn-premium"
                          style={{ height: 36, padding: "0 14px", fontSize: "0.8rem" }}
                          disabled={restoringId === r.id}
                          onClick={() => void restoreDepartment(r.id)}
                        >
                          <ArchiveRestore size={16} />
                          {restoringId === r.id ? "…" : "Restaurer"}
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="gov-table-footer">
        <div className="gov-table-footer-meta">
          Archives : <strong>{filteredRows.length}</strong> entités
        </div>
        {totalPages > 1 && (
          <div className="gov-pagination-btns">
            <button
              type="button"
              className="gov-pagination-btn"
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft size={16} />
            </button>
            <div className="gov-pagination-numbers">
              {pageItems.map((item, idx) =>
                item === "ellipsis" ? (
                  <span key={`e-${idx}`} className="gov-pagination-ellipsis" aria-hidden="true">
                    …
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    className={`gov-pagination-number ${currentPage === item ? "active" : ""}`}
                    onClick={() => setCurrentPage(item)}
                    aria-current={currentPage === item ? "page" : undefined}
                  >
                    {item}
                  </button>
                ),
              )}
            </div>
            <button
              type="button"
              className="gov-pagination-btn"
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
