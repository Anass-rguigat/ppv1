import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus, Users } from "lucide-react";
import { apiFetch } from "../../../../ims/api";
import { useAuth } from "../../../../ims/AuthContext";
import { can } from "../../../../ims/access";
import { imsError, imsSuccess } from "../../../../ims/notify";
import { IMS_CADRAGE_DETAIL_STYLES } from "../_shared/imsCadrageDetailStyles";
import UserAdminForm from "../_shared/UserAdminForm";

export default function ImsUserNewPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [roles, setRoles] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState("");
  const [newUser, setNewUser] = useState({
    username: "",
    full_name: "",
    email: "",
    password: "",
    role_id: "",
    department_id: "",
  });

  const loadMeta = useCallback(async () => {
    try {
      const [r, d] = await Promise.all([apiFetch("/roles"), apiFetch("/departments")]);
      setRoles(r);
      setDepartments(d);
    } catch (e) {
      imsError(e);
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  if (!can(user, "users:create")) {
    return (
      <div className="ind-detail">
        <style>{IMS_CADRAGE_DETAIL_STYLES}</style>
        <p>Accès réservé.</p>
        <Link to="/ims/users" className="ind-back">
          Retour à la liste
        </Link>
      </div>
    );
  }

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
            <div className="ind-ref">Nouveau compte</div>
            <h1 className="ind-title">Créer un utilisateur</h1>
            <p className="ind-kicker">Enregistrement d&apos;un collaborateur IMS</p>
          </div>
        </div>
      </div>

      {error ? <div className="ind-alert ind-alert-error">{error}</div> : null}

      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          try {
            await apiFetch("/users", {
              method: "POST",
              body: JSON.stringify({
                ...newUser,
                role_id: Number(newUser.role_id),
                department_id: Number(newUser.department_id),
                full_name: newUser.full_name || undefined,
              }),
            });
            imsSuccess("Utilisateur créé avec succès.");
            navigate("/ims/users");
          } catch (err) {
            imsError(err);
            setError(err.message);
          }
        }}
      >
        <UserAdminForm
          form={newUser}
          setForm={setNewUser}
          roles={roles}
          departments={departments}
          showPassword
        />

        <div className="ind-form-actions" style={{ border: "none", paddingTop: 0 }}>
          <button type="button" className="ind-btn ind-btn-ghost" onClick={() => navigate("/ims/users")}>
            Annuler
          </button>
          <button type="submit" className="ind-btn ind-btn-ok">
            <UserPlus size={16} strokeWidth={2.2} /> Créer l&apos;utilisateur
          </button>
        </div>
      </form>
    </div>
  );
}
