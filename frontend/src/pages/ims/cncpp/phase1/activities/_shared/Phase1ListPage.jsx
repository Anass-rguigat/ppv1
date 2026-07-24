import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../../../../ims/AuthContext";
import {
  canCreateCncppSubmission,
  canDeleteCncppSubmission,
  canEditCncppSubmission,
  canRestoreCncppSubmission,
} from "../../../../../../ims/access";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Eye,
  Filter,
  Download,
  RotateCcw,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { getPaginationItems } from "../../../../../../ims/paginationRange";

/**
 * Reusable list page used by all Phase 1 activities (interdependances,
 * parties prenantes, risques, validation/cadrage). UI-only, mock data is
 * passed via `items` prop. No backend calls.
 */
export default function Phase1ListPage({
  title,
  subtitle,
  icon: Icon,
  accentColor = "#15803d",
  accentSoft = "#f0fdf4",
  newPath,
  detailPathBuilder,
  backToPath = "/ims/cncpp/phase1",
  columns = [],
  statuses = [],
  items = [],
  emptyHint,
  countLabel = "entrées",
  showStats = true,
  searchKeys,
  searchPlaceholder,
  onViewRow,
  onEditRow,
  onDeleteRow,
  onRestoreRow,
  onDownloadRow,
  /** Affiche la suppression sans contrôle CNCPP (ex. CMS observatoire). */
  allowDelete = false,
  /** Affiche la modification sans contrôle CNCPP (ex. CMS observatoire). */
  allowEdit = false,
  topSlot = null,
  loading = false,
  /** Désactive la recherche locale (ex. recherche serveur gérée par la page parente). */
  disableSearch = false,
  /** Section secondaire (ex. page hub) : pas de lien retour, titre en h2, sans icône d’en-tête. */
  embedded = false,
  /** Clé stable de ligne (ex. hub multi-listes). */
  getRowKey = (row) => row.id,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const showCreate = Boolean(newPath && canCreateCncppSubmission(user));
  const showEditChrome = Boolean(onEditRow);
  const showRestore = Boolean(onRestoreRow && canRestoreCncppSubmission(user));
  const showDelete = Boolean(onDeleteRow && (allowDelete || canDeleteCncppSubmission(user)));
  const showView = Boolean(onViewRow || detailPathBuilder);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const safeItems = Array.isArray(items) ? items : [];
  const safeStatuses = Array.isArray(statuses) ? statuses : [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return safeItems.filter((row) => {
      const matchesQuery =
        disableSearch ||
        !q ||
        (searchKeys && searchKeys.length > 0
          ? searchKeys.some((k) => {
              const v = row[k];
              return typeof v === "string" && v.toLowerCase().includes(q);
            })
          : Object.values(row)
              .filter((v) => typeof v === "string")
              .some((v) => v.toLowerCase().includes(q)));
      const matchesStatus = statusFilter === "all" || row.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [safeItems, query, statusFilter, searchKeys, disableSearch]);


  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const pageItems = useMemo(
    () => getPaginationItems(safePage, totalPages),
    [safePage, totalPages],
  );

  const counts = useMemo(() => {
    const byStatus = safeStatuses.reduce((acc, s) => ({ ...acc, [s.id]: 0 }), {});
    safeItems.forEach((it) => {
      if (byStatus[it.status] !== undefined) byStatus[it.status] += 1;
    });
    return byStatus;
  }, [safeItems, safeStatuses]);

  return (
    <div className={`p1l-page${embedded ? " p1l-page-embedded" : ""}`}>
      <style>{`
        .p1l-page {
          padding: 0 0 40px 0;
          margin-top: -8px;
          font-family: 'Inter', system-ui, sans-serif;
          color: #0f172a;
        }

        .p1l-back {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #475569;
          font-size: 13px;
          font-weight: 600;
          padding: 4px 8px;
          border-radius: 8px;
          text-decoration: none;
          margin: 0 0 12px -8px;
        }
        .p1l-back:hover { background: #f1f5f9; color: #0f172a; }

        .p1l-header {
          display: flex;
          gap: 24px;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 20px;
        }
        .p1l-header-left {
          display: flex;
          gap: 18px;
          align-items: flex-start;
        }
        .p1l-icon-box {
          width: 56px; height: 56px;
          border-radius: 16px;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .p1l-title {
          font-size: 24px; font-weight: 800; color: #064e3b;
          margin: 0 0 6px 0; line-height: 1.2;
          display: inline-flex; align-items: center; gap: 10px;
        }
        .p1l-page-embedded .p1l-title {
          font-size: 18px;
        }
        .p1l-page-embedded .p1l-header {
          margin-bottom: 14px;
        }
        .p1l-subtitle {
          font-size: 13.5px; color: #64748b; margin: 0; max-width: 720px; line-height: 1.55;
        }
        .p1l-header-actions { display: flex; gap: 10px; flex-shrink: 0; }

        .p1l-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 10px 16px; border-radius: 10px;
          font-size: 13px; font-weight: 600; cursor: pointer;
          border: 1px solid transparent; transition: all 0.15s;
        }
        .p1l-btn-ghost {
          background: #ffffff; color: #475569; border-color: #e2e8f0;
        }
        .p1l-btn-ghost:hover { background: #f8fafc; color: #0f172a; }
        .p1l-btn-primary {
          background: #00402f; color: #ffffff; border-color: #00402f;
        }
        .p1l-btn-primary:hover { background: #064e3b; }

        .p1l-stats {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 14px; margin-bottom: 22px;
        }
        .p1l-stat {
          background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px;
          padding: 16px 18px; position: relative; overflow: hidden;
        }
        .p1l-stat-label {
          font-size: 11.5px; font-weight: 700; color: #64748b;
          text-transform: uppercase; letter-spacing: 0.06em;
        }
        .p1l-stat-value {
          font-size: 28px; font-weight: 800; color: #0f172a; margin-top: 4px;
        }
        .p1l-stat-dot {
          position: absolute; top: 16px; right: 16px;
          width: 10px; height: 10px; border-radius: 999px;
        }

        .p1l-toolbar {
          display: flex; gap: 12px; flex-wrap: wrap;
          padding: 12px; background: #ffffff;
          border: 1px solid #e2e8f0; border-radius: 14px;
          margin-bottom: 16px;
        }
        .p1l-search {
          display: flex; align-items: center; gap: 8px; flex: 1;
          padding: 0 12px; background: #f8fafc; border-radius: 10px;
          border: 1px solid transparent;
        }
        .p1l-search:focus-within { border-color: #16a34a; background: #ffffff; }
        .p1l-search input {
          flex: 1; border: none; background: transparent; outline: none;
          padding: 10px 0; font-size: 13.5px; color: #0f172a;
        }
        .p1l-search input::placeholder { color: #94a3b8; }

        .p1l-chip {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 8px 12px; border-radius: 999px;
          background: #f1f5f9; color: #475569;
          font-size: 12.5px; font-weight: 600; cursor: pointer;
          border: 1px solid transparent; transition: all 0.15s;
        }
        .p1l-chip:hover { background: #e2e8f0; color: #0f172a; }
        .p1l-chip.is-active {
          background: #ecfdf5; color: #064e3b; border-color: #a7f3d0;
        }
        .p1l-chip-count {
          background: rgba(15,23,42,0.08);
          padding: 1px 7px; border-radius: 999px; font-size: 11px;
        }
        .p1l-chip.is-active .p1l-chip-count { background: rgba(6,78,59,0.12); }

        .p1l-table-wrap {
          background: #ffffff; border: 1px solid #e2e8f0;
          border-radius: 16px; overflow: hidden;
        }
        .p1l-table {
          width: 100%; border-collapse: separate; border-spacing: 0;
          font-size: 13px;
        }
        .p1l-table thead th {
          text-align: left; font-weight: 700; color: #475569;
          font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.05em;
          background: #f8fafc; padding: 12px 18px;
          border-bottom: 1px solid #e2e8f0;
        }
        .p1l-table tbody td {
          padding: 14px 18px; border-bottom: 1px solid #f1f5f9;
          vertical-align: middle; color: #334155;
        }
        .p1l-table tbody tr:last-child td { border-bottom: none; }
        .p1l-table tbody tr { transition: background 0.15s; }
        .p1l-table tbody tr:hover { background: #f8fafc; }

        .p1l-cell-title {
          font-weight: 700; color: #0f172a;
        }
        .p1l-cell-sub {
          color: #64748b; font-size: 12px; margin-top: 2px;
        }

        .p1l-author {
          display: inline-flex; align-items: center; gap: 8px;
        }
        .p1l-avatar {
          width: 28px; height: 28px; border-radius: 50%;
          background: #ecfdf5; color: #064e3b;
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 700; flex-shrink: 0;
        }

        .p1l-badge {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 4px 10px; border-radius: 999px;
          font-size: 11.5px; font-weight: 700;
          line-height: 1; white-space: nowrap;
        }
        .p1l-badge::before {
          content: ""; width: 6px; height: 6px; border-radius: 50%;
          background: currentColor; opacity: 0.9;
        }

        .p1l-actions { display: flex; gap: 4px; justify-content: flex-end; }
        .p1l-iconbtn {
          width: 30px; height: 30px; border-radius: 8px;
          display: inline-flex; align-items: center; justify-content: center;
          border: 1px solid transparent; background: transparent; color: #64748b;
          cursor: pointer; transition: all 0.15s;
        }
        .p1l-iconbtn:hover { background: #f1f5f9; color: #0f172a; border-color: #e2e8f0; }
        .p1l-iconbtn.is-danger:hover { color: #dc2626; background: #fef2f2; border-color: #fecaca; }

        .p1l-pagination {
          display: flex; align-items: center; justify-content: space-between;
          padding: 14px 18px; background: #f8fafc;
          border-top: 1px solid #e2e8f0;
          font-size: 12.5px; color: #475569;
        }
        .p1l-pager-btns { display: flex; gap: 6px; align-items: center; }
        .p1l-pager-btn {
          width: 32px; height: 32px; border-radius: 8px;
          border: 1px solid #e2e8f0; background: #ffffff;
          display: inline-flex; align-items: center; justify-content: center;
          color: #475569; cursor: pointer;
        }
        .p1l-pager-btn:hover:not(:disabled) { background: #f1f5f9; color: #0f172a; }
        .p1l-pager-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .p1l-pager-num {
          padding: 0 10px; height: 32px; min-width: 32px;
          border-radius: 8px; border: 1px solid #e2e8f0; background: #ffffff;
          display: inline-flex; align-items: center; justify-content: center;
          color: #475569; font-weight: 600; cursor: pointer;
        }
        .p1l-pager-num.is-active {
          background: #00402f; color: #ffffff; border-color: #00402f;
        }
        .p1l-pager-ellipsis {
          min-width: 28px; height: 32px;
          display: inline-flex; align-items: center; justify-content: center;
          color: #94a3b8; font-weight: 700; letter-spacing: 0.06em;
          user-select: none;
        }

        .p1l-empty {
          padding: 60px 20px; text-align: center; color: #64748b;
        }
        .p1l-empty-icon {
          width: 56px; height: 56px; border-radius: 50%;
          background: #f1f5f9; color: #64748b;
          display: inline-flex; align-items: center; justify-content: center;
          margin-bottom: 12px;
        }
        .p1l-empty-title { font-weight: 700; color: #0f172a; margin: 0 0 4px 0; }
        .p1l-empty-text { margin: 0; font-size: 13px; }
      `}</style>

      {!embedded ? (
        <Link to={backToPath} className="p1l-back">
          <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la Phase 1
        </Link>
      ) : null}

      <div className="p1l-header">
        <div className="p1l-header-left">
          {!embedded ? (
            <div className="p1l-icon-box" style={{ background: accentSoft, color: accentColor }}>
              {Icon ? <Icon size={26} strokeWidth={2} /> : <Sparkles size={26} strokeWidth={2} />}
            </div>
          ) : null}
          <div>
            {embedded ? (
              <h2 className="p1l-title">{title}</h2>
            ) : (
              <h1 className="p1l-title">{title}</h1>
            )}
            {subtitle ? <p className="p1l-subtitle">{subtitle}</p> : null}
          </div>
        </div>
        <div className="p1l-header-actions">
          {showCreate ? (
            <button
              type="button"
              className="p1l-btn p1l-btn-primary"
              onClick={() => navigate(newPath)}
            >
              <Plus size={15} strokeWidth={2.5} />
              Nouvelle entrée
            </button>
          ) : null}
        </div>
      </div>

      {showStats ? (
        <div className="p1l-stats">
          <div className="p1l-stat">
            <span className="p1l-stat-label">Total</span>
            <div className="p1l-stat-value">{safeItems.length}</div>
            <span className="p1l-stat-dot" style={{ background: "#0f172a" }} />
          </div>
          {safeStatuses.map((s) => (
            <div className="p1l-stat" key={s.id}>
              <span className="p1l-stat-label">{s.label}</span>
              <div className="p1l-stat-value">{counts[s.id] || 0}</div>
              <span className="p1l-stat-dot" style={{ background: s.color }} />
            </div>
          ))}
        </div>
      ) : null}

      {topSlot}

      {!disableSearch || safeStatuses.length > 0 ? (
      <div className="p1l-toolbar">
        {!disableSearch ? (
          <div className="p1l-search">
            <Search size={15} strokeWidth={2.2} color="#94a3b8" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={searchPlaceholder || `Rechercher dans les ${countLabel}…`}
            />
          </div>
        ) : null}
        {safeStatuses.length > 0 ? (
          <>
            <button
              type="button"
              className={`p1l-chip ${statusFilter === "all" ? "is-active" : ""}`}
              onClick={() => {
                setStatusFilter("all");
                setPage(1);
              }}
            >
              <Filter size={13} strokeWidth={2.5} />
              Tous
              <span className="p1l-chip-count">{safeItems.length}</span>
            </button>
            {safeStatuses.map((s) => (
              <button
                type="button"
                key={s.id}
                className={`p1l-chip ${statusFilter === s.id ? "is-active" : ""}`}
                onClick={() => {
                  setStatusFilter(s.id);
                  setPage(1);
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: 999, background: s.color, display: "inline-block" }} />
                {s.label}
                <span className="p1l-chip-count">{counts[s.id] || 0}</span>
              </button>
            ))}
          </>
        ) : null}
      </div>
      ) : null}

      <div className="p1l-table-wrap">
        {loading ? (
          <div className="p1l-empty">
            <p className="p1l-empty-text">Chargement…</p>
          </div>
        ) : paged.length === 0 ? (
          <div className="p1l-empty">
            <div className="p1l-empty-icon">
              <Search size={22} strokeWidth={2} />
            </div>
            <p className="p1l-empty-title">Aucun résultat</p>
            <p className="p1l-empty-text">{emptyHint || "Aucune entrée ne correspond à votre recherche."}</p>
          </div>
        ) : (
          <>
            <table className="p1l-table">
              <thead>
                <tr>
                  {columns.map((c) => (
                    <th key={c.key} style={c.thStyle}>{c.label}</th>
                  ))}
                  <th style={{ width: 1, textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((row) => (
                  <tr key={String(getRowKey(row))}>
                    {columns.map((c) => (
                      <td key={c.key} style={c.tdStyle}>
                        {c.render
                          ? c.render(row, { statuses })
                          : row[c.key]}
                      </td>
                    ))}
                    <td>
                      <div className="p1l-actions">
                        {showView ? (
                          <button
                            type="button"
                            className="p1l-iconbtn"
                            title="Voir"
                            onClick={() => {
                              if (onViewRow) onViewRow(row);
                              else if (detailPathBuilder) navigate(detailPathBuilder(row));
                            }}
                          >
                            <Eye size={15} strokeWidth={2} />
                          </button>
                        ) : null}
                        {showEditChrome && (allowEdit || canEditCncppSubmission(user, row)) ? (
                          <button
                            type="button"
                            className="p1l-iconbtn"
                            title="Modifier"
                            onClick={() => onEditRow(row)}
                          >
                            <Pencil size={15} strokeWidth={2} />
                          </button>
                        ) : null}
                        {onDownloadRow ? (
                          <button
                            type="button"
                            className="p1l-iconbtn"
                            title="Télécharger (PDF)"
                            onClick={() => onDownloadRow(row)}
                          >
                            <Download size={15} strokeWidth={2} />
                          </button>
                        ) : null}
                        {showRestore ? (
                          <button
                            type="button"
                            className="p1l-iconbtn"
                            title="Restaurer"
                            onClick={() => onRestoreRow(row)}
                          >
                            <RotateCcw size={15} strokeWidth={2} />
                          </button>
                        ) : null}
                        {showDelete ? (
                          <button
                            type="button"
                            className="p1l-iconbtn is-danger"
                            title="Supprimer"
                            onClick={() => onDeleteRow(row)}
                          >
                            <Trash2 size={15} strokeWidth={2} />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="p1l-pagination">
              <span>
                {filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filtered.length)} sur {filtered.length} {countLabel}
              </span>
              <div className="p1l-pager-btns">
                <button
                  type="button"
                  className="p1l-pager-btn"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={16} />
                </button>
                {pageItems.map((item, idx) =>
                  item === "ellipsis" ? (
                    <span key={`e-${idx}`} className="p1l-pager-ellipsis" aria-hidden="true">
                      …
                    </span>
                  ) : (
                    <button
                      type="button"
                      key={item}
                      className={`p1l-pager-num ${item === safePage ? "is-active" : ""}`}
                      onClick={() => setPage(item)}
                      aria-current={item === safePage ? "page" : undefined}
                    >
                      {item}
                    </button>
                  ),
                )}
                <button
                  type="button"
                  className="p1l-pager-btn"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Helpers exposés pour les pages enfants ───────────────── */

export function StatusBadge({ status, statuses = [] }) {
  const def = (Array.isArray(statuses) ? statuses : []).find((s) => s.id === status);
  if (!def) return <span>{status}</span>;
  return (
    <span
      className="p1l-badge"
      style={{ background: def.bg, color: def.color }}
    >
      {def.label}
    </span>
  );
}

export function AuthorCell({ name, role }) {
  const initials = (name || "?")
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span className="p1l-author">
      <span className="p1l-avatar">{initials}</span>
      <span>
        <div style={{ fontWeight: 600, color: "#0f172a" }}>{name}</div>
        {role ? (
          <div style={{ color: "#64748b", fontSize: 11.5 }}>{role}</div>
        ) : null}
      </span>
    </span>
  );
}

export function TitleCell({ title, sub }) {
  return (
    <div>
      <div className="p1l-cell-title">{title}</div>
      {sub ? <div className="p1l-cell-sub">{sub}</div> : null}
    </div>
  );
}
