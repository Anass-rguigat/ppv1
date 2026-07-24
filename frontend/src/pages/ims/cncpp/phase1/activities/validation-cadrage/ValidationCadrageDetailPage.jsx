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
  FileCheck2,
  History,
  Pencil,
  RefreshCw,
  RotateCcw,
  Save,
  User,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../../../../../ims/AuthContext";
import { canDecideCncppSubmission, canEditCncppSubmission, canRestoreCncppSubmission } from "../../../../../../ims/access";
import { StatusBadge, AuthorCell } from "../_shared/Phase1ListPage";
import { STATUSES } from "./mockData";
import {
  decisionPhase1Submission,
  getPhase1Submission,
  getPolitiqueCadrageContext,
  restorePhase1Submission,
  updatePhase1Submission,
} from "../../../../../../ims/phase1Api";
import { isoToFrDate } from "../_shared/phase1Dates";
import { useCncppDetailEditing } from "../_shared/useCncppDetailEditing";
import { phase1DetailDisplayPayload, phase1PolicyDisplayTitle } from "../_shared/phase1DetailViewPrimitives";
import CncppWorkflowActions, { CncppRejectionBanner } from "../../../_shared/CncppWorkflowActions";
import ValidationCadrageDetailView from "./ValidationCadrageDetailView";
import ValidationCadrageStep3 from "./ValidationCadrageStep3";
import {
  clearValidationBridge,
  enrichValidationCadrageDetailPayload,
  loadValidationBridge,
} from "../validationProblematiquesBridge";
import '../../../_shared/activity/cncppActivityPages.css';

const ACTION_META = {
  created: { label: "Création", color: "#0369a1", bg: "#e0f2fe", icon: CircleDot },
  updated: { label: "Modification", color: "#7c2d12", bg: "#ffedd5", icon: Pencil },
  validated: { label: "Validation", color: "#166534", bg: "#dcfce7", icon: CheckCircle2 },
  rejected: { label: "Rejet", color: "#b91c1c", bg: "#fee2e2", icon: XCircle },
  deleted: { label: "Suppression", color: "#0f172a", bg: "#f1f5f9", icon: RefreshCw },
  restored: { label: "Restauration", color: "#0f766e", bg: "#ccfbf1", icon: RefreshCw },
};

export default function ValidationCadrageDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState(null);
  const [displayPayload, setDisplayPayload] = useState(null);
  const canEdit = canEditCncppSubmission(user, detail);
  const { isEditing, startEditing, stopEditing, clearEditQuery } = useCncppDetailEditing(canEdit);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const d = await getPhase1Submission("validation-cadrage", id);
      setDetail(d);
      const pid = d?.politique_publique_id ?? d?.politique?.id;
      if (pid != null && !Number.isNaN(Number(pid))) {
        try {
          const ctx = await getPolitiqueCadrageContext(Number(pid));
          setDisplayPayload(enrichValidationCadrageDetailPayload(d, ctx));
        } catch {
          setDisplayPayload(phase1DetailDisplayPayload(d));
        }
      } else {
        setDisplayPayload(phase1DetailDisplayPayload(d));
      }
    } catch (e) {
      toast.error(e.message || "Chargement impossible");
      setDetail(null);
      setDisplayPayload(null);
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
  const canRestore = canRestoreCncppSubmission(user);
  const archived = Boolean(detail?.is_archived);

  const policyTitle = useMemo(() => phase1PolicyDisplayTitle(detail), [detail]);

  const saveEdit = async (payload) => {
    try {
      await updatePhase1Submission("validation-cadrage", id, payload);
      stopEditing();
      await load();
      toast.success("Modifications enregistrées");
    } catch (e) {
      toast.error(e.message || "Échec de l'enregistrement");
    }
  };

  
  const handleRestore = async () => {
    try {
      await restorePhase1Submission("validation-cadrage", id);
      await load();
      toast.success("Saisie restaurée");
    } catch (e) {
      toast.error(e.message || "Restauration impossible");
    }
  };
  const decide = async (status, rejectionReason) => {
    try {
      const updated = await decisionPhase1Submission("validation-cadrage", id, status, rejectionReason);
      setDetail(updated);
      toast.success(status === "validated" ? "Validée" : "Rejetée");
    } catch (e) {
      toast.error(e.message || "Action impossible");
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
        <Link to="/ims/cncpp/phase1/validation/list">← Retour à la liste</Link>
        <p>Saisie introuvable.</p>
      </div>
    );
  }

  return (
    <div className="ind-detail vcd-api-detail">
<Link to="/ims/cncpp/phase1/validation/list" className="ind-back">
        <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la liste
      </Link>

      {detail.status === "rejected" ? (
        <CncppRejectionBanner reason={detail.rejection_reason} canEdit={canEdit} />
      ) : null}

      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box">
            <FileCheck2 size={26} strokeWidth={2} />
          </div>
          <div>
            <div className="ind-ref">{detail.publicId}</div>
            <h1 className="ind-title">
              {policyTitle || "Note de cadrage"}
            </h1>
            <p className="p1-detail-kicker">Validation de cadrage · fiche de synthèse</p>
            <div className="ind-status-row">
              <StatusBadge status={detail.status} statuses={STATUSES} />
              {archived ? (
                <span className="ind-archived-pill">Archivée</span>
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

      <ValidationCadrageDetailForm
        key={`${detail.id}-${isEditing ? "e" : "v"}`}
        detail={detail}
        displayPayload={displayPayload || phase1DetailDisplayPayload(detail)}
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

function ValidationCadrageDetailForm({ detail, displayPayload, editing, canEdit, onCancel, onSave }) {
  const formRef = React.useRef(null);
  const [formPayload, setFormPayload] = React.useState(detail.payload);
  const [formPayloadKey, setFormPayloadKey] = React.useState(`${detail.id}-${detail.updated_at || ""}-edit`);

  React.useEffect(() => {
    const bridge = loadValidationBridge();
    if (bridge?.submissionId === detail.id && bridge.validationPayload) {
      setFormPayload(bridge.validationPayload);
      setFormPayloadKey(`${detail.id}-prob-${Date.now()}`);
      clearValidationBridge();
      return;
    }
    setFormPayload(detail.payload);
    setFormPayloadKey(`${detail.id}-${detail.updated_at || ""}-edit`);
  }, [detail.id, detail.payload, detail.updated_at]);

  const handleSave = () => {
    const body = formRef.current?.getPayload?.();
    if (body) onSave(body);
  };

  if (!editing) {
    return <ValidationCadrageDetailView payload={displayPayload} />;
  }

  return (
    <>
      <p className="p1-edit-banner">
        Mode édition : le formulaire ci-dessous remplace la fiche jusqu&apos;à enregistrement ou annulation.
      </p>
      <ValidationCadrageStep3
        ref={formRef}
        initialPayloadKey={formPayloadKey}
        initialPayload={formPayload}
        readOnly={!canEdit}
        variant="edit"
        returnContext={{
          returnTo: `/ims/cncpp/phase1/validation/${detail.id}?edit=1`,
          returnState: { resumeEdit: true },
          mode: "edit",
          submissionId: detail.id,
        }}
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

