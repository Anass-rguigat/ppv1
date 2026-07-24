import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BarChart3 } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import {
  can,
  canAccessObsIndicateurs,
  canDecideObsIndicateur,
  canPublishObsIndicateur,
  canWriteObsIndicateur,
  isRole,
  ROLES,
} from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import Phase1ListPage, { TitleCell } from "../cncpp/phase1/activities/_shared/Phase1ListPage";
import { policyUsageLabel, policyUsageTotal } from "./obsDeleteUi";
import { useObsDeleteModal } from "./useObsDeleteModal";

const STATUS_META = {
  draft: { label: "Brouillon", color: "#64748b", bg: "#f1f5f9" },
  in_review: { label: "En validation", color: "#b45309", bg: "#fef3c7" },
  rejected: { label: "Rejeté", color: "#b91c1c", bg: "#fee2e2" },
  validated: { label: "À publier", color: "#1d4ed8", bg: "#dbeafe" },
  published: { label: "Publié", color: "#047857", bg: "#d1fae5" },
};

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.draft;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "2px 8px",
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 600,
        color: meta.color,
        background: meta.bg,
      }}
    >
      {meta.label}
    </span>
  );
}

export default function ObsPoliciesListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const { runDelete, DeleteModal } = useObsDeleteModal();
  const canWrite = canWriteObsIndicateur(user);
  const canDecide = canDecideObsIndicateur(user);
  const canPublish = canPublishObsIndicateur(user);
  const isAdmin = isRole(user, ROLES.ADMIN);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await obsAdminFetch("/policies");
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      imsError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (canAccessObsIndicateurs(user)) refresh();
  }, [refresh, user]);

  const listRows = useMemo(
    () =>
      rows.map((p) => ({
        id: String(p.id),
        ref: `IND-${p.id}`,
        title: p.title,
        sub:
          [p.domain_label, p.ministry_label, p.politique_publique_title]
            .filter(Boolean)
            .join(" · ") || p.slug,
        status: p.workflow_status,
        _raw: p,
      })),
    [rows],
  );

  if (!canAccessObsIndicateurs(user)) return <p>Accès réservé.</p>;

  return (
    <>
      <Phase1ListPage
        title="Indicateurs politique publique"
        subtitle="Création → validation → publication admin sur le portail public."
        icon={BarChart3}
        accentColor="#0f766e"
        accentSoft="#ccfbf1"
        backToPath={can(user, "obs:manage") ? "/ims/dashboard" : "/ims/cncpp"}
        newPath={canWrite ? "/ims/observatoire/politiques/new" : undefined}
        columns={[
          { key: "ref", label: "Réf.", tdStyle: { fontFamily: "monospace", fontSize: 12 } },
          { key: "title", label: "Indicateur", render: (r) => <TitleCell title={r.title} sub={r.sub} /> },
          {
            key: "status",
            label: "Statut",
            render: (r) => <StatusBadge status={r.status} />,
          },
        ]}
        items={listRows}
        countLabel="indicateurs"
        searchKeys={["title", "sub", "ref"]}
        showStats={false}
        loading={loading}
        allowEdit
        onEditRow={(r) => navigate(`/ims/observatoire/politiques/${r._raw.id}`)}
        allowDelete={isAdmin}
        onDeleteRow={
          isAdmin
            ? async (r) => {
                try {
                  const usage = r._raw.usage;
                  await runDelete({
                    usage,
                    usageTotal: policyUsageTotal(usage),
                    blockedMessage: policyUsageLabel,
                    blockedTitle: "Impossible de supprimer cet indicateur",
                    confirmTitle: "Supprimer l'indicateur",
                    confirmLabelText: `l'indicateur « ${r.title} »`,
                    deleteRequest: () =>
                      obsAdminFetch(`/policies/${r._raw.id}`, { method: "DELETE" }),
                    onSuccess: () => {
                      imsSuccess("Indicateur supprimé.");
                      refresh();
                    },
                  });
                } catch (e) {
                  imsError(e);
                }
              }
            : undefined
        }
        emptyHint={
          canDecide || canPublish
            ? "Aucun indicateur en attente pour votre périmètre."
            : "Créez un indicateur lié à une politique publique."
        }
      />
      {DeleteModal}
    </>
  );
}
