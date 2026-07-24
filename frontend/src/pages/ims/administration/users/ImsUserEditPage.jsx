import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Power,
  Save,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { apiFetch } from "../../../../ims/api";
import { useAuth } from "../../../../ims/AuthContext";
import { can } from "../../../../ims/access";
import { imsError, imsSuccess } from "../../../../ims/notify";
import { StatusBadge } from "../../cncpp/phase1/activities/_shared/Phase1ListPage";
import { IMS_CADRAGE_DETAIL_STYLES } from "../_shared/imsCadrageDetailStyles";
import { formatTs, USER_STATUSES } from "../_shared/userAdminConfig";
import UserAdminForm from "../_shared/UserAdminForm";

export default function ImsUserEditPage() {
  const { userId } = useParams();
  const id = Number(userId);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    username: "",
    role_id: "",
    department_id: "",
    email: "",
    full_name: "",
  });

  const refresh = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const u = await apiFetch(`/users/${id}`);
      const [r, d] = await Promise.all([apiFetch("/roles"), apiFetch("/departments")]);
      setDetail(u);
      setRoles(r);
      setDepartments(d);
      setForm({
        username: u.username ?? "",
        role_id: u.role_id != null ? String(u.role_id) : "",
        department_id: u.department_id != null ? String(u.department_id) : "",
        email: u.email ?? "",
        full_name: u.full_name ?? "",
      });
    } catch (e) {
      imsError(e);
      setError(e.message);
      setDetail(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!can(user, "users:update") || !can(user, "users:read")) return;
    if (!Number.isFinite(id)) return;
    refresh();
  }, [refresh, user, id]);

  const save = async () => {
    setError("");
    try {
      await apiFetch(`/users/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          username: form.username.trim(),
          email: form.email.trim(),
          full_name: form.full_name.trim() ? form.full_name.trim() : null,
          role_id: Number(form.role_id),
          department_id: Number(form.department_id),
        }),
      });
      imsSuccess("Modifications enregistrées.");
      navigate(`/ims/users/${id}`);
    } catch (e) {
      imsError(e);
      setError(e.message);
    }
  };

  const toggleAccountStatus = async () => {
    if (!detail) return;
    try {
      await apiFetch(`/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !detail.is_active }),
      });
      imsSuccess(!detail.is_active ? "Compte activé." : "Compte désactivé.");
      await refresh();
    } catch (e) {
      imsError(e);
      setError(e.message);
    }
  };

  if (!can(user, "users:update")) {
    return (
      <div className="ind-detail">
        <style>{IMS_CADRAGE_DETAIL_STYLES}</style>
        <Link to="/ims/users" className="ind-back">
          Retour à la liste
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

  const statusId = detail.is_active ? "active" : "inactive";

  return (
    <div className="ind-detail">
      <style>{IMS_CADRAGE_DETAIL_STYLES}</style>

      <Link to={`/ims/users/${id}`} className="ind-back">
        <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la fiche
      </Link>

      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box">
            <Users size={26} strokeWidth={2} />
          </div>
          <div>
            <div className="ind-ref">USR-{detail.id}</div>
            <h1 className="ind-title">Modifier — {detail.username}</h1>
            <p className="ind-kicker">Mise à jour du profil et des affectations</p>
            <div className="ind-status-row">
              <StatusBadge status={statusId} statuses={USER_STATUSES} />
            </div>
          </div>
        </div>
        <div className="ind-header-actions">
          <button
            type="button"
            className={detail.is_active ? "ind-btn ind-btn-no" : "ind-btn ind-btn-ok"}
            onClick={toggleAccountStatus}
          >
            <Power size={16} strokeWidth={2.2} />
            {detail.is_active ? "Désactiver" : "Réactiver"}
          </button>
        </div>
      </div>

      {error ? <div className="ind-alert ind-alert-error">{error}</div> : null}

      <section className="ind-card ind-meta-bar">
        <div className="ind-meta-row">
          {detail.is_active ? <UserCheck size={15} /> : <UserX size={15} />}
          <div>
            <span className="ind-meta-label">Statut</span>
            <div className="ind-meta-value">
              {detail.is_active ? "Compte actif" : "Compte désactivé"}
            </div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Calendar size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Création</span>
            <div className="ind-meta-value">{formatTs(detail.created_at)}</div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Clock size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Mise à jour</span>
            <div className="ind-meta-value">{formatTs(detail.updated_at)}</div>
          </div>
        </div>
      </section>

      <UserAdminForm form={form} setForm={setForm} roles={roles} departments={departments} />

      <div className="ind-form-actions" style={{ marginBottom: 16 }}>
        <button type="button" className="ind-btn ind-btn-ghost" onClick={() => navigate(`/ims/users/${id}`)}>
          Annuler
        </button>
        <button type="button" className="ind-btn ind-btn-ok" onClick={save}>
          <Save size={16} strokeWidth={2.2} /> Enregistrer
        </button>
      </div>
    </div>
  );
}
