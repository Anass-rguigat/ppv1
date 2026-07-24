import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  CircleDot,
  ClipboardList,
  History,
  Pencil,
  RefreshCw,
  User,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import {
  canDecideCncppSubmission,
  canEditCncppSubmission,
  canRestoreCncppSubmission,
} from "../../../../../../ims/access";
import { StatusBadge, AuthorCell } from "../../../phase1/activities/_shared/Phase1ListPage";
import { STATUSES } from "../../../phase1/activities/interdependances/mockData";
import {
  decisionPhase3ChecklistAdoption,
  getPhase3ChecklistAdoption,
  restorePhase3ChecklistAdoption,
} from "../../../../../../ims/phase3Api";
import { getPolitiquePublique } from "../../../../../../ims/phase1Api";
import { isoToFrDate } from "../../../phase1/activities/_shared/phase1Dates";
import {
  phase1DetailDisplayPayload,
  phase1PolicyDisplayTitle,
} from "../../../phase1/activities/_shared/phase1DetailViewPrimitives";
import CncppWorkflowActions, { CncppRejectionBanner } from "../../../_shared/CncppWorkflowActions";
import ChecklistAdoptionDetailView from "./ChecklistAdoptionDetailView";
import {
  CHECKLIST_ADOPTION_FORM_PATH,
  politiqueSnapshotFromApiRow,
  writeChecklistAdoptionDraft,
} from "./checklistAdoptionBridge";
import { normalizePhase1PolitiqueId } from "../../../phase1/activities/validationProblematiquesBridge";
import '../../../_shared/activity/cncppActivityPages.css';

const ACTION_META = {
  created: { label: "Création", color: "#0369a1", bg: "#e0f2fe", icon: CircleDot },
  updated: { label: "Modification", color: "#7c2d12", bg: "#ffedd5", icon: Pencil },
  validated: { label: "Validation", color: "#166534", bg: "#dcfce7", icon: CheckCircle2 },
  rejected: { label: "Rejet", color: "#b91c1c", bg: "#fee2e2", icon: XCircle },
  deleted: { label: "Suppression", color: "#0f172a", bg: "#f1f5f9", icon: RefreshCw },
  restored: { label: "Restauration", color: "#0f766e", bg: "#ccfbf1", icon: RefreshCw },
};

export default function ChecklistAdoptionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [politiqueFetched, setPolitiqueFetched] = useState(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const d = await getPhase3ChecklistAdoption(id);
      setDetail(d);
    } catch (e) {
      toast.error(e.message || "Chargement impossible");
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!detail) {
      setPolitiqueFetched(null);
      return undefined;
    }
    const pid = normalizePhase1PolitiqueId(
      detail.politique_publique_id ?? detail.politiquePubliqueId
    );
    if (detail.politique && pid != null && detail.politique.id === pid) {
      setPolitiqueFetched(null);
      return undefined;
    }
    if (pid == null) {
      setPolitiqueFetched(null);
      return undefined;
    }
    let cancelled = false;
    getPolitiquePublique(pid)
      .then((row) => {
        if (!cancelled) setPolitiqueFetched(politiqueSnapshotFromApiRow(row));
      })
      .catch(() => {
        if (!cancelled) setPolitiqueFetched(null);
      });
    return () => {
      cancelled = true;
    };
  }, [detail]);

  const displayPayload = useMemo(() => {
    if (!detail) return null;
    const pol = politiqueFetched ?? detail.politique ?? null;
    return phase1DetailDisplayPayload({ ...detail, politique: pol });
  }, [detail, politiqueFetched]);

  const canEdit = canEditCncppSubmission(user, detail);

  const openEditForm = useCallback(() => {
    if (!canEdit || !detail) return;
    const pid = detail.politique_publique_id;
    const contenu = detail.payload?.contenu;
    writeChecklistAdoptionDraft(pid, {
      contenu,
      existingSubmissionId: detail.id,
      wizardStep: 1,
    });
    navigate(CHECKLIST_ADOPTION_FORM_PATH, {
      state: {
        resumePolitiquePubliqueId: pid,
        resumeWizardStep: 1,
        resumeSubmissionId: detail.id,
      },
    });
  }, [canEdit, detail, navigate]);

  useEffect(() => {
    if (searchParams.get("edit") === "1" && detail && !loading) {
      if (!canEdit) {
        const next = new URLSearchParams(searchParams);
        next.delete("edit");
        setSearchParams(next, { replace: true });
        return;
      }
      openEditForm();
      const next = new URLSearchParams(searchParams);
      next.delete("edit");
      setSearchParams(next, { replace: true });
    }
  }, [searchParams, detail, loading, openEditForm, setSearchParams, canEdit]);

  const orderedHistory = useMemo(() => {
    const h = detail?.payload?.history;
    if (!Array.isArray(h)) return [];
    return [...h].reverse().map((evt, idx) => ({
      id: evt.id || `hist-${idx}`,
      action: evt.action || "updated",
      actor: evt.actor || "—",
      actorDept: evt.actorDept || "—",
      timestamp: evt.timestamp || "—",
      summary: evt.summary || "",
      changes: Array.isArray(evt.changes) ? evt.changes : [],
    }));
  }, [detail?.payload?.history]);

  const archived = Boolean(detail?.is_archived);
  const canDecide = detail && canDecideCncppSubmission(user, detail);
  const canRestore = canRestoreCncppSubmission(user);
  const policyTitle = useMemo(() => phase1PolicyDisplayTitle(detail), [detail]);

  const decide = async (status, rejectionReason) => {
    try {
      const updated = await decisionPhase3ChecklistAdoption(id, status, rejectionReason);
      setDetail(updated);
      toast.success(status === "validated" ? "Checklist validée" : "Checklist rejetée");
    } catch (e) {
      toast.error(e.message || "Action impossible");
    }
  };

  const handleRestore = async () => {
    try {
      await restorePhase3ChecklistAdoption(id);
      await load();
      toast.success("Checklist restaurée");
    } catch (e) {
      toast.error(e.message || "Restauration impossible");
    }
  };

  if (loading) {
    return <div style={{ padding: 24, fontFamily: "Inter, sans-serif" }}>Chargement…</div>;
  }

  if (!detail) {
    return (
      <div style={{ padding: 24, fontFamily: "Inter, sans-serif" }}>
        <Link to="/ims/cncpp/phase3/checklist-adoption/list">← Retour à la liste</Link>
        <p>Checklist introuvable.</p>
      </div>
    );
  }

  return (
    <div className="ind-detail">
<Link to="/ims/cncpp/phase3/checklist-adoption/list" className="ind-back">
        <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la liste
      </Link>

      {detail.status === "rejected" ? (
        <CncppRejectionBanner reason={detail.rejection_reason} canEdit={canEdit} />
      ) : null}

      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box frm-detail-icon">
            <ClipboardList size={26} strokeWidth={2} />
          </div>
          <div>
            <div className="ind-ref">{detail.publicId}</div>
            <h1 className="ind-title frm-detail-title">{policyTitle || "Checklist"}</h1>
            <p style={{ margin: "0 0 8px", fontSize: 13, color: "#64748b" }}>
              Assurance qualité et de convergence — principes 1 à 5
            </p>
            <div className="ind-status-row">
              <StatusBadge status={detail.status} statuses={STATUSES} />
              {archived ? <span className="ind-archived-pill">Supprimée</span> : null}
            </div>
          </div>
        </div>
        <div className="ind-header-actions">
          {archived && canRestore ? (
            <button type="button" className="ind-btn ind-btn-ok" onClick={handleRestore}>
              <RefreshCw size={15} strokeWidth={2.2} /> Restaurer
            </button>
          ) : null}
          {!archived && canEdit ? (
            <button type="button" className="ind-btn ind-btn-ghost" onClick={openEditForm}>
              <Pencil size={15} strokeWidth={2.2} /> Modifier
            </button>
          ) : null}
          {!archived ? (
            <CncppWorkflowActions
              canDecide={canDecide}
              canPublish={false}
              status={detail.status}
              onDecide={decide}
            />
          ) : null}
        </div>
      </div>

      <section className="ind-card ind-meta-bar">
        <div className="ind-meta-row">
          <User size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Saisie par</span>
            <div className="ind-meta-value">
              <AuthorCell name={detail.author} />
            </div>
          </div>
        </div>
        <div className="ind-meta-row">
          <RefreshCw size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Département</span>
            <div className="ind-meta-value">{detail.department}</div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Calendar size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Création</span>
            <div className="ind-meta-value">{isoToFrDate(detail.created_at)}</div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Calendar size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Mise à jour</span>
            <div className="ind-meta-value">
              {detail.updated_at ? isoToFrDate(detail.updated_at) : "—"}
            </div>
          </div>
        </div>
      </section>

      {displayPayload ? <ChecklistAdoptionDetailView payload={displayPayload} /> : null}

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
                    <Icon size={14} strokeWidth={2.2} />
                  </div>
                  <div className="ind-tl-content">
                    <div className="ind-tl-row">
                      <span
                        className="p1l-badge"
                        style={{ background: meta.bg, color: meta.color, border: `1px solid ${meta.color}22` }}
                      >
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
                    {evt.changes.length > 0 ? (
                      <ul className="ind-tl-changes">
                        {evt.changes.map((c, i) => (
                          <li key={`${evt.id}-c-${i}`}>
                            <span className="ind-tl-field">{c.field}</span>
                            <span className="ind-tl-diff">
                              <span className="ind-tl-before">{c.before}</span>
                              <span aria-hidden>→</span>
                              <span className="ind-tl-after">{c.after}</span>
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

