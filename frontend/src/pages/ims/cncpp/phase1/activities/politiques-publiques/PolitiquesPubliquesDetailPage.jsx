import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Globe,
  History,
  Pencil,
  RefreshCw,
  RotateCcw,
  Trash2,
  User,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { getPolitiquePublique, restorePolitiquePublique } from "../../../../../../ims/phase1Api";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canEditPolitique, canRestorePolitique } from "../../../../../../ims/access";
import PolitiquePubliquePolicyDetailView from "./PolitiquePubliquePolicyDetailView";
import { isoToFrDateTime } from "../_shared/phase1Dates";

const ACTION_META = {
  created: { label: "Création", color: "#0369a1", bg: "#e0f2fe", icon: CircleDot },
  updated: { label: "Modification", color: "#7c2d12", bg: "#ffedd5", icon: Pencil },
  validated: { label: "Validation", color: "#166534", bg: "#dcfce7", icon: CheckCircle2 },
  rejected: { label: "Rejet", color: "#b91c1c", bg: "#fee2e2", icon: XCircle },
  deleted: { label: "Suppression", color: "#0f172a", bg: "#f1f5f9", icon: Trash2 },
  restored: { label: "Restauration", color: "#0f766e", bg: "#ccfbf1", icon: RefreshCw },
};

export default function PolitiquesPubliquesDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const archivedOk = searchParams.get("archived") === "1";
  const canEdit = canEditPolitique(user);
  const canRestore = canRestorePolitique(user);

  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const d = await getPolitiquePublique(id, { archivedOk });
      setDetail(d);
    } catch (e) {
      toast.error(e.message || "Chargement impossible");
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [id, archivedOk]);

  useEffect(() => {
    load();
  }, [load]);

  const orderedHistory = useMemo(() => {
    const h = detail?.history;
    if (!Array.isArray(h)) return [];
    return [...h];
  }, [detail?.history]);

  const handleRestore = async () => {
    try {
      await restorePolitiquePublique(id);
      toast.success("Politique restaurée");
      navigate(`/ims/cncpp/phase1/politiques-publiques/${id}`, { replace: true });
    } catch (e) {
      toast.error(e.message || "Restauration impossible");
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 24, fontFamily: "Inter, sans-serif" }}>Chargement…</div>
    );
  }

  if (!detail) {
    return (
      <div style={{ padding: 24, fontFamily: "Inter, sans-serif" }}>
        <Link to="/ims/cncpp/phase1/politiques-publiques/list">← Retour à la liste</Link>
        <p>Politique introuvable.</p>
      </div>
    );
  }

  const archived = Boolean(detail.is_archived);
  const authorName = String(detail.created_by?.full_name || "").trim() || "—";

  return (
    <div className="ind-detail">
      <style>{`${politiqueDetailStyles}
        .pol-icon-box {
          background: #ccfbf1;
          color: #0f766e;
        }
        .pol-title {
          color: #115e59;
        }
        .pol-kicker {
          margin: -4px 0 10px 0;
          font-size: 13px;
          font-weight: 600;
          color: #64748b;
          letter-spacing: 0.01em;
        }
      `}</style>

      <Link to="/ims/cncpp/phase1/politiques-publiques/list" className="ind-back">
        <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la liste
      </Link>

      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box pol-icon-box">
            <Globe size={26} strokeWidth={2} />
          </div>
          <div>
            <div className="ind-ref">{detail.publicId ?? `POL-${detail.id}`}</div>
            <h1 className="ind-title pol-title">{detail.title ?? "Politique publique"}</h1>
            <p className="pol-kicker">Fiche politique · Phase 1</p>
            <div className="ind-status-row">
              {archived ? <span className="ind-archived-pill">Archivée</span> : null}
            </div>
          </div>
        </div>
        <div className="ind-header-actions">
          {!archived && canEdit ? (
            <button
              type="button"
              className="ind-btn ind-btn-ghost"
              onClick={() => navigate(`/ims/cncpp/phase1/politiques-publiques/${id}/edit`)}
            >
              <Pencil size={15} strokeWidth={2.2} /> Modifier
            </button>
          ) : null}
          {archived && canRestore ? (
            <button type="button" className="ind-btn ind-btn-ok" onClick={handleRestore}>
              <RotateCcw size={16} strokeWidth={2.2} /> Restaurer
            </button>
          ) : null}
        </div>
      </div>

      <section className="ind-card ind-meta-bar">
        <div className="ind-meta-row">
          <User size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Créée par</span>
            <div className="ind-meta-value">{authorName}</div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Calendar size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Création</span>
            <div className="ind-meta-value">{isoToFrDateTime(detail.created_at)}</div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Calendar size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Dernière mise à jour</span>
            <div className="ind-meta-value">{detail.updated_at ? isoToFrDateTime(detail.updated_at) : "—"}</div>
          </div>
        </div>
      </section>

      <section className="ind-card">
        <PolitiquePubliquePolicyDetailView
          policyMeta={detail.policyMeta}
          title={detail.title}
          showHeader={false}
          department={detail.department}
          domainLabelOverride={detail.domain_label}
        />
      </section>

      <section className="ind-card ind-history">
        <div className="ind-section-head">
          <h2 className="ind-section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <History size={16} strokeWidth={2.2} /> Historique
          </h2>
        </div>
        {orderedHistory.length === 0 ? (
          <p className="ind-text" style={{ color: "#64748b" }}>
            Aucun événement.
          </p>
        ) : (
          <ol className="ind-timeline">
            {orderedHistory.map((evt) => {
              const meta = ACTION_META[evt.action] || ACTION_META.updated;
              const Icon = meta.icon;
              return (
                <li key={evt.id} className="ind-tl-item">
                  <div className="ind-tl-iconwrap" style={{ background: meta.bg, color: meta.color }}>
                    <Icon size={14} strokeWidth={2.4} />
                  </div>
                  <div className="ind-tl-content">
                    <div className="ind-tl-row">
                      <span className="p1l-badge" style={{ background: meta.bg, color: meta.color }}>
                        {meta.label}
                      </span>
                      <span className="ind-tl-actor">
                        par <strong>{evt.actor}</strong>
                        {evt.actorDept && evt.actorDept !== "—" ? (
                          <> · <span style={{ color: "#64748b" }}>{evt.actorDept}</span></>
                        ) : null}
                      </span>
                      <span className="ind-tl-time">{evt.timestamp}</span>
                    </div>
                    {evt.summary ? <div className="ind-tl-summary">{evt.summary}</div> : null}
                    {evt.changes?.length ? (
                      <ul className="ind-tl-changes">
                        {evt.changes.map((c, idx) => (
                          <li key={idx}>
                            <span className="ind-tl-field">{c.field}</span>
                            <span className="ind-tl-diff">
                              <span className="ind-tl-before">{String(c.before) || "(vide)"}</span>
                              <ChevronRight size={12} strokeWidth={2.4} />
                              <span className="ind-tl-after">{String(c.after) || "(vide)"}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <div className="ind-footer">
        <button type="button" className="ind-btn ind-btn-ghost" onClick={() => navigate(-1)}>
          Retour
        </button>
      </div>
    </div>
  );
}
/** Aligné sur la fiche détail problématiques (Phase 1). */
const politiqueDetailStyles = `
  .ind-detail {
    padding: 0 0 40px 0;
    margin-top: -8px;
    font-family: 'Inter', system-ui, sans-serif;
    color: #0f172a;
  }
  .ind-back {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #475569;
    font-size: 13px;
    font-weight: 600;
    padding: 4px 8px;
    border-radius: 8px;
    text-decoration: none;
    margin: 0 0 14px -8px;
  }
  .ind-back:hover { background: #f1f5f9; color: #0f172a; }

  .ind-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 24px;
    margin-bottom: 22px;
  }
  .ind-header-left { display: flex; gap: 18px; align-items: flex-start; }
  .ind-icon-box {
    width: 56px; height: 56px;
    border-radius: 16px;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .ind-ref {
    font-size: 12px;
    color: #64748b;
    font-family: ui-monospace, Menlo, monospace;
    margin-bottom: 4px;
  }
  .ind-title {
    margin: 0 0 8px 0;
    font-size: 22px;
    font-weight: 800;
    line-height: 1.2;
  }
  .ind-status-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }
  .ind-archived-pill {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    padding: 4px 10px;
    border-radius: 999px;
    background: #f1f5f9;
    color: #64748b;
    border: 1px solid #e2e8f0;
  }

  .ind-header-actions {
    display: flex; gap: 10px; flex-shrink: 0; align-items: center; flex-wrap: wrap;
    justify-content: flex-end;
  }

  .ind-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 20px 22px;
    margin-bottom: 16px;
  }

  .ind-meta-bar {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
  }
  .ind-meta-row { display: flex; gap: 12px; align-items: flex-start; color: #475569; }
  .ind-meta-label {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #64748b;
    display: block;
    margin-bottom: 2px;
  }
  .ind-meta-value { color: #0f172a; font-size: 14px; font-weight: 600; }

  .ind-section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 14px;
  }
  .ind-section-title {
    margin: 0;
    font-size: 13px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: #475569;
  }
  .ind-text {
    margin: 0;
    color: #334155;
    font-size: 14px;
    line-height: 1.6;
  }

  .ind-history { margin-top: 8px; }
  .ind-timeline {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 14px;
  }
  .ind-tl-item {
    display: grid;
    grid-template-columns: 28px 1fr;
    gap: 14px;
    align-items: flex-start;
  }
  .ind-tl-iconwrap {
    width: 28px; height: 28px;
    border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    flex-shrink: 0;
  }
  .ind-tl-content {
    background: #f8fafc;
    border: 1px solid #f1f5f9;
    border-radius: 10px;
    padding: 12px 14px;
  }
  .ind-tl-row {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    align-items: center;
    margin-bottom: 4px;
  }
  .ind-tl-actor { font-size: 13px; color: #334155; }
  .ind-tl-time {
    margin-left: auto;
    font-size: 12px;
    color: #94a3b8;
    font-weight: 500;
  }
  .ind-tl-summary { font-size: 13px; color: #475569; margin-top: 2px; }
  .ind-tl-changes {
    list-style: none;
    margin: 8px 0 0 0;
    padding: 0;
    display: grid;
    gap: 6px;
  }
  .ind-tl-changes li {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    flex-wrap: wrap;
    background: #ffffff;
    border: 1px solid #f1f5f9;
    border-radius: 8px;
    padding: 8px 10px;
  }
  .ind-tl-field {
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #475569;
  }
  .ind-tl-diff {
    display: flex;
    gap: 6px;
    align-items: center;
    flex-wrap: wrap;
    font-size: 13px;
  }
  .ind-tl-before {
    background: #fef2f2;
    color: #b91c1c;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 12px;
  }
  .ind-tl-after {
    background: #ecfdf5;
    color: #166534;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 12px;
  }

  .ind-footer {
    margin-top: 22px;
    padding: 16px 18px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
  }
  .ind-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 18px;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    border: 1px solid transparent;
    transition: all 0.15s;
  }
  .ind-btn-ghost { background: #fff; border-color: #e2e8f0; color: #475569; }
  .ind-btn-ghost:hover { background: #f8fafc; color: #0f172a; }
  .ind-btn-ok { background: #00402f; border-color: #00402f; color: #fff; }
  .ind-btn-ok:hover { background: #064e3b; }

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
`;

