import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Users,
  History,
  Pencil,
  RefreshCw,
  RotateCcw,
  Save,
  User,
  X,
  XCircle,
  Globe,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import {
  canDecideCncppSubmission,
  canEditCncppSubmission,
  canPublishCncppSubmission,
  canRestoreCncppSubmission,
} from "../../../../../../ims/access";
import { StatusBadge, AuthorCell } from "../_shared/Phase1ListPage";
import { STATUSES } from "./mockData";
import {
  decisionPhase1Submission,
  getPhase1Submission,
  publishPhase1Submission,
  restorePhase1Submission,
  updatePhase1Submission,
} from "../../../../../../ims/phase1Api";
import { isoToFrDate } from "../_shared/phase1Dates";
import { useCncppDetailEditing } from "../_shared/useCncppDetailEditing";
import { phase1DetailDisplayPayload, phase1PolicyDisplayTitle } from "../_shared/phase1DetailViewPrimitives";
import { resolvePolitiquePubliqueIdFromSubmission } from "../_shared/Phase1SubmissionWorkflowBar";
import {
  normalizePhase1PolitiqueId,
  isPhase1MatrixPayloadEffectivelyEmpty,
  PHASE1_EMPTY_FORM_TOAST,
  stablePhase1MatrixPayloadSignature,
} from "../validationProblematiquesBridge";
import CncppWorkflowActions, { CncppRejectionBanner } from "../../../_shared/CncppWorkflowActions";
import PartiesPrenantesDetailView from "./PartiesPrenantesDetailView";
import PartiesPrenantesStep3 from "./PartiesPrenantesStep3";
import '../../../_shared/activity/cncppActivityPages.css';

const ACTION_META = {
  created: { label: "Création", color: "#0369a1", bg: "#e0f2fe", icon: CircleDot },
  updated: { label: "Modification", color: "#7c2d12", bg: "#ffedd5", icon: Pencil },
  validated: { label: "Validation", color: "#166534", bg: "#dcfce7", icon: CheckCircle2 },
  rejected: { label: "Rejet", color: "#b91c1c", bg: "#fee2e2", icon: XCircle },
  published: { label: "Publiée", color: "#1d4ed8", bg: "#dbeafe", icon: Globe },
  unpublished: { label: "Dépublication", color: "#475569", bg: "#f1f5f9", icon: EyeOff },
  deleted: { label: "Suppression", color: "#0f172a", bg: "#f1f5f9", icon: RefreshCw },
  restored: { label: "Restauration", color: "#0f766e", bg: "#ccfbf1", icon: RefreshCw },
};

export default function PartiesPrenantesDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const canEdit = canEditCncppSubmission(user, detail);
  const { isEditing, startEditing, stopEditing, clearEditQuery } = useCncppDetailEditing(canEdit);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const d = await getPhase1Submission("parties-prenantes", id);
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


  const orderedHistory = useMemo(() => {
    const h = detail?.payload?.history;
    if (!Array.isArray(h)) return [];
    return [...h].reverse();
  }, [detail?.payload?.history]);

  const canDecide = detail && canDecideCncppSubmission(user, detail);
  const canPublish = canPublishCncppSubmission(user, detail, "parties-prenantes");
  const canRestore = canRestoreCncppSubmission(user);
  const archived = Boolean(detail?.is_archived);

  const policyTitle = useMemo(() => phase1PolicyDisplayTitle(detail), [detail]);

  const handleRestore = async () => {
    try {
      await restorePhase1Submission("parties-prenantes", id);
      await load();
      toast.success("Saisie restaurée");
    } catch (e) {
      toast.error(e.message || "Restauration impossible");
    }
  };

  const saveEdit = async (payload) => {
    try {
      const oldRows = Array.isArray(detail.payload?.parties) ? detail.payload.parties : [];
      const baselinePayload = { parties: oldRows };
      const baselinePid = normalizePhase1PolitiqueId(resolvePolitiquePubliqueIdFromSubmission(detail));
      const nextPid = normalizePhase1PolitiqueId(
        payload.politiquePubliqueId !== undefined && payload.politiquePubliqueId !== null
          ? payload.politiquePubliqueId
          : resolvePolitiquePubliqueIdFromSubmission(detail)
      );
      const nextPayload = { parties: Array.isArray(payload.parties) ? payload.parties : [] };
      if (
        stablePhase1MatrixPayloadSignature("parties-prenantes", baselinePayload, baselinePid) ===
        stablePhase1MatrixPayloadSignature("parties-prenantes", nextPayload, nextPid)
      ) {
        stopEditing();
        return;
      }
      if (isPhase1MatrixPayloadEffectivelyEmpty("parties-prenantes", nextPayload)) {
        toast.error(PHASE1_EMPTY_FORM_TOAST["parties-prenantes"]);
        return;
      }
      const updated = await updatePhase1Submission("parties-prenantes", id, payload);
      setDetail(updated);
      stopEditing();
      toast.success("Modifications enregistrées");
    } catch (e) {
      toast.error(e.message || "Échec de l'enregistrement");
    }
  };

  const decide = async (status, rejectionReason) => {
    try {
      const updated = await decisionPhase1Submission("parties-prenantes", id, status, rejectionReason);
      setDetail(updated);
      toast.success(status === "validated" ? "Validée" : "Rejetée");
    } catch (e) {
      toast.error(e.message || "Action impossible");
    }
  };

  const publish = async (publishFlag) => {
    try {
      const updated = await publishPhase1Submission("parties-prenantes", id, publishFlag);
      setDetail(updated);
      toast.success(publishFlag ? "Publiée sur la plateforme publique" : "Publication retirée");
    } catch (e) {
      toast.error(e.message || "Publication impossible");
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
        <Link to="/ims/cncpp/phase1/parties-prenantes/list">← Retour à la liste</Link>
        <p>Saisie introuvable.</p>
      </div>
    );
  }

  return (
    <div className="ind-detail">
<Link to="/ims/cncpp/phase1/parties-prenantes/list" className="ind-back">
        <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la liste
      </Link>

      {detail.status === "rejected" ? (
        <CncppRejectionBanner reason={detail.rejection_reason} canEdit={canEdit} />
      ) : null}

      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box">
            <Users size={26} strokeWidth={2} />
          </div>
          <div>
            <div className="ind-ref">{detail.publicId}</div>
            <h1 className="ind-title">{policyTitle || "Parties prenantes"}</h1>
            <p className="p1-detail-kicker">Cartographie · fiche de synthèse</p>
            <div className="ind-status-row">
              <StatusBadge status={detail.status} statuses={STATUSES} />
              {archived ? (
                <span className="ind-archived-pill">Supprimée</span>
              ) : null}
            </div>
          </div>
        </div>
        <div className="ind-header-actions">
          {archived && canRestore ? (
            <button type="button" className="ind-btn ind-btn-ok" onClick={handleRestore}>
              <RotateCcw size={16} strokeWidth={2.2} /> Restaurer
            </button>
          ) : null}
          {!archived && !isEditing && canEdit ? (
            <button type="button" className="ind-btn ind-btn-ghost" onClick={startEditing}>
              <Pencil size={15} strokeWidth={2.2} /> Modifier
            </button>
          ) : null}
          {!archived && !isEditing ? (
            <CncppWorkflowActions
              canDecide={canDecide}
              canPublish={!!canPublish}
              status={detail.status}
              onDecide={decide}
              onPublish={publish}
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

      <PartiesPrenantesDetailForm
        key={`${detail.id}-${isEditing ? "e" : "v"}`}
        detail={detail}
        editing={isEditing && !archived}
        canEdit={canEdit}
        onCancel={() => {
          stopEditing();
          load();
        }}
        onSave={saveEdit}
      />

      <section className="ind-card ind-history">
        <div className="ind-section-head">
          <h2 className="ind-section-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <History size={16} strokeWidth={2.2} /> Historique
          </h2>
        </div>
        {orderedHistory.length === 0 ? (
          <p className="ind-text" style={{ color: "#64748b" }}>Aucun événement.</p>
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

function PartiesPrenantesDetailForm({ detail, editing, canEdit, onCancel, onSave }) {
  const formRef = React.useRef(null);

  const handleSave = () => {
    const body = formRef.current?.getPayload?.();
    if (!body || !Array.isArray(body.parties)) return;
    const pid = resolvePolitiquePubliqueIdFromSubmission(detail);
    onSave({
      parties: body.parties,
      ...(pid != null ? { politiquePubliqueId: pid } : {}),
    });
  };

  if (!editing) {
    return (
      <PartiesPrenantesDetailView
        payload={phase1DetailDisplayPayload(detail)}
        politiqueShowHeader={false}
      />
    );
  }

  const partiesOnly = {
    parties: Array.isArray(detail.payload?.parties) ? detail.payload.parties : [],
  };

  return (
    <>
      <p className="p1-edit-banner">
        Mode édition : le formulaire ci-dessous remplace la fiche jusqu&apos;à enregistrement ou annulation.
      </p>
      <PartiesPrenantesStep3
        ref={formRef}
        initialPayloadKey={`${detail.id}-${detail.updated_at || ""}-edit`}
        initialPayload={partiesOnly}
        readOnly={!canEdit}
      />
      <div className="ind-footer" style={{ marginTop: 0 }}>
        <button type="button" className="ind-btn ind-btn-ghost" onClick={onCancel}>
          <X size={16} strokeWidth={2.2} /> Annuler les modifications
        </button>
        <button type="button" className="ind-btn ind-btn-ok" onClick={handleSave}>
          <Save size={16} strokeWidth={2.2} /> Enregistrer les modifications
        </button>
      </div>
    </>
  );
}

