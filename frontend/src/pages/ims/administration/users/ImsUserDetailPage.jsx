import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Building2,
  Calendar,
  Clock,
  Mail,
  Pencil,
  Power,
  Shield,
  User,
  Users,
} from "lucide-react";
import { apiFetch } from "../../../../ims/api";
import { useAuth } from "../../../../ims/AuthContext";
import { can } from "../../../../ims/access";
import { imsError, imsSuccess } from "../../../../ims/notify";
import { roleLabelFr } from "../../../../ims/auditLogPresentation";
import { StatusBadge } from "../../cncpp/phase1/activities/_shared/Phase1ListPage";
import { IMS_CADRAGE_DETAIL_STYLES } from "../_shared/imsCadrageDetailStyles";
import { formatTs, USER_STATUSES } from "../_shared/userAdminConfig";

export default function ImsUserDetailPage() {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`/users/${userId}`);
      setUser(data);
    } catch (e) {
      imsError(e);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!can(currentUser, "users:read")) return;
    load();
  }, [load, currentUser]);

  const toggleStatus = async () => {
    if (!user) return;
    try {
      await apiFetch(`/users/${user.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: !user.is_active }),
      });
      imsSuccess(!user.is_active ? "Utilisateur activé." : "Utilisateur désactivé.");
      await load();
    } catch (e) {
      imsError(e);
    }
  };

  if (!can(currentUser, "users:read")) {
    return (
      <div className="ind-detail">
        <p>Accès restreint.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="ind-detail">
        <p style={{ color: "#64748b" }}>Chargement du profil…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="ind-detail">
        <Link to="/ims/users" className="ind-back">
          <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la liste
        </Link>
        <p>Utilisateur introuvable.</p>
      </div>
    );
  }

  const statusId = user.is_active ? "active" : "inactive";
  const displayName = user.full_name || user.username;

  return (
    <div className="ind-detail">
      <style>{IMS_CADRAGE_DETAIL_STYLES}</style>

      <Link to="/ims/users" className="ind-back">
        <ArrowLeft size={14} strokeWidth={2.5} /> Retour à la liste
      </Link>

      <div className="ind-header">
        <div className="ind-header-left">
          <div className="ind-icon-box">
            <Users size={26} strokeWidth={2} />
          </div>
          <div>
            <div className="ind-ref">USR-{user.id}</div>
            <h1 className="ind-title">{displayName}</h1>
            <p className="ind-kicker">Fiche utilisateur · annuaire IMS</p>
            <div className="ind-status-row">
              <StatusBadge status={statusId} statuses={USER_STATUSES} />
              <span className="p1l-badge" style={{ background: "#e0e7ff", color: "#3730a3" }}>
                {roleLabelFr(user.role) || user.role}
              </span>
            </div>
          </div>
        </div>
        <div className="ind-header-actions">
          {can(currentUser, "users:update") ? (
            <Link to={`/ims/users/${user.id}/edit`} className="ind-btn ind-btn-ghost">
              <Pencil size={15} strokeWidth={2.2} /> Modifier
            </Link>
          ) : null}
          {can(currentUser, "users:update") ? (
            <button
              type="button"
              className={user.is_active ? "ind-btn ind-btn-no" : "ind-btn ind-btn-ok"}
              onClick={toggleStatus}
            >
              <Power size={16} strokeWidth={2.2} />
              {user.is_active ? "Désactiver" : "Réactiver"}
            </button>
          ) : null}
        </div>
      </div>

      <section className="ind-card ind-meta-bar">
        <div className="ind-meta-row">
          <User size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Identifiant</span>
            <div className="ind-meta-value">{user.username}</div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Mail size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">E-mail</span>
            <div className="ind-meta-value">{user.email}</div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Building2 size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Département</span>
            <div className="ind-meta-value">
              {user.department_abbr ? (
                <>
                  <strong>{user.department_abbr}</strong>
                  {user.department_name ? ` — ${user.department_name}` : null}
                </>
              ) : (
                user.department_name ?? "—"
              )}
            </div>
          </div>
        </div>
        <div className="ind-meta-row">
          <Shield size={15} strokeWidth={2.2} />
          <div>
            <span className="ind-meta-label">Rôle système</span>
            <div className="ind-meta-value">{roleLabelFr(user.role) || user.role}</div>
          </div>
        </div>
      </section>

      <section className="ind-card">
        <div className="ind-section-head">
          <h2 className="ind-section-title">
            <User size={16} strokeWidth={2.2} /> Coordonnées et accès
          </h2>
        </div>
        <div className="ind-details-grid">
          <div className="ind-detail-item">
            <label>Nom complet</label>
            <div className="ind-detail-value">{user.full_name || "—"}</div>
          </div>
          <div className="ind-detail-item">
            <label>Statut du compte</label>
            <div className="ind-detail-value">
              <StatusBadge status={statusId} statuses={USER_STATUSES} />
            </div>
          </div>
          <div className="ind-detail-item">
            <label>
              <Calendar size={12} style={{ marginRight: 4, verticalAlign: "-2px" }} />
              Créé le
            </label>
            <div className="ind-detail-value">{formatTs(user.created_at)}</div>
          </div>
          <div className="ind-detail-item">
            <label>
              <Clock size={12} style={{ marginRight: 4, verticalAlign: "-2px" }} />
              Mis à jour
            </label>
            <div className="ind-detail-value">{formatTs(user.updated_at)}</div>
          </div>
        </div>
      </section>

      <div className="ind-footer">
        <button type="button" className="ind-btn ind-btn-ghost" onClick={() => navigate(-1)}>
          Retour
        </button>
      </div>
    </div>
  );
}
