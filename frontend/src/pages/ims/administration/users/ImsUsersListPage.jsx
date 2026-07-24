import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Users } from "lucide-react";
import { apiFetch } from "../../../../ims/api";
import { useAuth } from "../../../../ims/AuthContext";
import { can } from "../../../../ims/access";
import { imsError, imsSuccess } from "../../../../ims/notify";
import Phase1ListPage, { StatusBadge, TitleCell } from "../../cncpp/phase1/activities/_shared/Phase1ListPage";
import { formatUserListRows, USER_STATUSES } from "../_shared/userAdminConfig";

const COLUMNS = [
  {
    key: "ref",
    label: "Référence",
    tdStyle: {
      color: "#64748b",
      fontFamily: "ui-monospace, Menlo, monospace",
      fontSize: 12,
    },
  },
  {
    key: "title",
    label: "Utilisateur",
    render: (row) => <TitleCell title={row.title} sub={row.sub} />,
  },
  {
    key: "roleLabel",
    label: "Rôle",
    render: (row) => <span style={{ fontWeight: 600 }}>{row.roleLabel}</span>,
  },
  { key: "department", label: "Département" },
  {
    key: "status",
    label: "Statut",
    render: (row, ctx) => <StatusBadge status={row.status} statuses={ctx.statuses} />,
  },
];

export default function ImsUsersListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch("/users");
      setUsers(data);
    } catch (e) {
      imsError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!can(user, "users:read")) return;
    refresh();
  }, [refresh, user]);

  const rows = useMemo(() => formatUserListRows(users), [users]);

  if (!can(user, "users:read")) {
    return (
      <div className="p1l-page">
        <div className="p1l-empty">
          <div className="p1l-empty-icon">
            <Shield size={22} />
          </div>
          <p className="p1l-empty-title">Accès restreint</p>
          <p className="p1l-empty-text">Vous ne pouvez pas consulter l&apos;annuaire utilisateurs.</p>
        </div>
      </div>
    );
  }

  return (
    <Phase1ListPage
      title="Utilisateurs"
      subtitle="Annuaire des comptes IMS — rôles, départements et statuts d'accès."
      icon={Users}
      accentColor="#1d4ed8"
      accentSoft="#dbeafe"
      backToPath="/ims/dashboard"
      newPath={can(user, "users:create") ? "/ims/users/new" : undefined}
      columns={COLUMNS}
      statuses={USER_STATUSES}
      items={rows}
      countLabel="utilisateurs"
      searchKeys={["ref", "title", "sub", "author", "department", "roleLabel"]}
      searchPlaceholder="Rechercher par référence, nom, e-mail, rôle ou département…"
      emptyHint="Aucun utilisateur enregistré."
      loading={loading}
      onViewRow={(row) => navigate(`/ims/users/${row._raw.id}`)}
      onEditRow={
        can(user, "users:update")
          ? (row) => navigate(`/ims/users/${row._raw.id}/edit`)
          : undefined
      }
      getRowKey={(row) => row.id}
    />
  );
}
