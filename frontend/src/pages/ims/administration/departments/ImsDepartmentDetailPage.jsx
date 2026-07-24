import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Pencil,
  RotateCcw,
  Shield,
} from "lucide-react";
import { apiFetch } from "../../../../ims/api";
import { useAuth } from "../../../../ims/AuthContext";
import { can } from "../../../../ims/access";
import { imsError, imsSuccess } from "../../../../ims/notify";
import { StatusBadge } from "../../cncpp/phase1/activities/_shared/Phase1ListPage";
import { IMS_CADRAGE_DETAIL_STYLES } from "../_shared/imsCadrageDetailStyles";
import { DEPARTMENT_STATUSES, formatTs } from "../_shared/departmentAdminConfig";

export default function ImsDepartmentDetailPage() {
  const { departmentId } = useParams();
  const id = Number(departmentId);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await apiFetch(`/departments/${id}`);
      setDetail(d);
    } catch (e) {
      imsError(e);
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!can(user, "departments:read") || !Number.isFinite(id)) return;
    load();
  }, [load, user, id]);

  const restore = async () => {
    try {
      await apiFetch(`/departments/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ is_archived: false }),
      });
      imsSuccess("Département restauré.");
      navigate("/ims/departments");
    } catch (e) {
      imsError(e);
    }
  };

  if (!can(user, "departments:read")) {
    return (
      <div className="ind-detail">
        <p>Accès restreint.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="ind-detail">
        <style>{IMS_CADRAGE_DETAIL_STYLES}</style>
        <p style={{ color: "#64748b" }}>Chargement…</p>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="ind-detail">
        <style>{IMS_CADRAGE_DETAIL_STYLES}</style>
        <Link to="/ims/departments" className="ind-back">
          <ArrowLeft size={14} /> Retour à la liste
        </Link>
        <p>Département introuvable.</p>
      </div>
    );
  }

  const statusId = detail.is_archived ? "archived" : "active";

  return (
    <div className="ind-detail">
      <style>{IMS_CADRAGE_DETAIL_STYLES}</style>

      <Link to="/ims/departments" className="ind-back">
        <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la liste
      </Link>

      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box" style={{ background: "#ccfbf1", color: "#0d9488" }}>
            <Building2 size={26} strokeWidth={2} />
          </div>
          <div>
            <div className="ind-ref">DEPT-{detail.id}</div>
            <h1 className="ind-title">{detail.abbr ? `${detail.abbr} — ${detail.name}` : detail.name}</h1>
            <p className="ind-kicker">Référentiel organisationnel · IMS</p>
            <div className="ind-status-row">
              <StatusBadge status={statusId} statuses={DEPARTMENT_STATUSES} />
            </div>
          </div>
        </div>
        <div className="ind-header-actions">
          {detail.is_archived && can(user, "departments:update") ? (
            <button type="button" className="ind-btn ind-btn-ok" onClick={restore}>
              <RotateCcw size={16} /> Restaurer
            </button>
          ) : null}
          {can(user, "departments:update") && !detail.is_archived ? (
            <Link to={`/ims/departments/${id}/edit`} className="ind-btn ind-btn-ghost">
              <Pencil size={15} /> Modifier
            </Link>
          ) : null}
        </div>
      </div>

      <section className="ind-card ind-meta-bar">
        <div className="ind-meta-row">
          <Building2 size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Abréviation</span>
            <div className="ind-meta-value">{detail.abbr || "—"}</div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Building2 size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Nom officiel</span>
            <div className="ind-meta-value">{detail.name}</div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Calendar size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Création</span>
            <div className="ind-meta-value">{formatTs(detail.created_at)}</div>
          </div>
        </div>
        {detail.is_archived ? (
          <div className="ind-meta-row">
            <Clock size={15} strokeWidth={2.2} />
            <div>
              <span className="ind-meta-label">Archivé le</span>
              <div className="ind-meta-value">{formatTs(detail.archived_at)}</div>
            </div>
          </div>
        ) : null}
      </section>

      <div className="ind-footer">
        <button type="button" className="ind-btn ind-btn-ghost" onClick={() => navigate(-1)}>
          Retour
        </button>
      </div>
    </div>
  );
}
