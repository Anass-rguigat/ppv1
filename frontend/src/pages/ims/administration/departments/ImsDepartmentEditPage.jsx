import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  RotateCcw,
  Save,
  Shield,
} from "lucide-react";
import { apiFetch } from "../../../../ims/api";
import { useAuth } from "../../../../ims/AuthContext";
import { can } from "../../../../ims/access";
import { imsError, imsSuccess } from "../../../../ims/notify";
import { StatusBadge } from "../../cncpp/phase1/activities/_shared/Phase1ListPage";
import { IMS_CADRAGE_DETAIL_STYLES } from "../_shared/imsCadrageDetailStyles";
import { DEPARTMENT_STATUSES, formatTs } from "../_shared/departmentAdminConfig";

export default function ImsDepartmentEditPage() {
  const { departmentId } = useParams();
  const id = Number(departmentId);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [abbr, setAbbr] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const d = await apiFetch(`/departments/${id}`);
      setDetail(d);
      setName(d.name ?? "");
      setAbbr(d.abbr ?? "");
    } catch (e) {
      imsError(e);
      setError(e.message);
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!can(user, "departments:update") || !Number.isFinite(id)) return;
    refresh();
  }, [refresh, user, id]);

  const save = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await apiFetch(`/departments/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ name: name.trim(), abbr: abbr.trim() }),
      });
      imsSuccess("Département mis à jour.");
      navigate(`/ims/departments/${id}`);
    } catch (err) {
      imsError(err);
      setError(err.message);
    }
  };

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

  if (!can(user, "departments:update")) {
    return (
      <div className="ind-detail">
        <style>{IMS_CADRAGE_DETAIL_STYLES}</style>
        <Link to="/ims/departments" className="ind-back">
          Retour
        </Link>
        <p>Accès réservé.</p>
      </div>
    );
  }

  if (loading || !detail) {
    return (
      <div className="ind-detail">
        <style>{IMS_CADRAGE_DETAIL_STYLES}</style>
        <p style={{ color: "#64748b" }}>Chargement…</p>
      </div>
    );
  }

  const statusId = detail.is_archived ? "archived" : "active";

  return (
    <div className="ind-detail">
      <style>{IMS_CADRAGE_DETAIL_STYLES}</style>

      <Link to={`/ims/departments/${id}`} className="ind-back">
        <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la fiche
      </Link>

      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box" style={{ background: "#ccfbf1", color: "#0d9488" }}>
            <Building2 size={26} strokeWidth={2} />
          </div>
          <div>
            <div className="ind-ref">DEPT-{detail.id}</div>
            <h1 className="ind-title">Modifier — {detail.name}</h1>
            <p className="ind-kicker">Mise à jour du référentiel</p>
            <div className="ind-status-row">
              <StatusBadge status={statusId} statuses={DEPARTMENT_STATUSES} />
            </div>
          </div>
        </div>
        {detail.is_archived ? (
          <div className="ind-header-actions">
            <button type="button" className="ind-btn ind-btn-ok" onClick={restore}>
              <RotateCcw size={16} /> Restaurer
            </button>
          </div>
        ) : null}
      </div>

      {error ? <div className="ind-alert ind-alert-error">{error}</div> : null}

      <section className="ind-card ind-meta-bar">
        <div className="ind-meta-row">
          <Calendar size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Créé le</span>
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

      {!detail.is_archived ? (
        <form onSubmit={save}>
          <section className="ind-card">
            <div className="ind-section-head">
              <h2 className="ind-section-title">
                <Building2 size={16} /> Identité du département
              </h2>
            </div>
            <div className="ind-form-grid">
              <div className="ind-field ind-field-full">
                <label htmlFor="dept-edit-name">Nom officiel</label>
                <input
                  id="dept-edit-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="ind-field">
                <label htmlFor="dept-edit-abbr">Abréviation</label>
                <input
                  id="dept-edit-abbr"
                  value={abbr}
                  onChange={(e) => setAbbr(e.target.value.toUpperCase())}
                  maxLength={16}
                  required
                />
              </div>
            </div>
          </section>

          <div className="ind-form-actions">
            <button
              type="button"
              className="ind-btn ind-btn-ghost"
              onClick={() => navigate(`/ims/departments/${id}`)}
            >
              Annuler
            </button>
            <button type="submit" className="ind-btn ind-btn-ok">
              <Save size={16} /> Enregistrer
            </button>
          </div>
        </form>
      ) : (
        <p className="ind-text" style={{ color: "#64748b" }}>
          Restaurez ce département pour le modifier à nouveau.
        </p>
      )}
    </div>
  );
}
