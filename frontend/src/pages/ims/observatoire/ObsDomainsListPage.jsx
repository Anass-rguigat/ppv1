import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Globe } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import { can, canAccessObsDomaines } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import Phase1ListPage, { TitleCell } from "../cncpp/phase1/activities/_shared/Phase1ListPage";
import { domainUsageLabel, domainUsageTotal } from "./obsDeleteUi";
import { useObsDeleteModal } from "./useObsDeleteModal";

export default function ObsDomainsListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const { runDelete, DeleteModal } = useObsDeleteModal();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await obsAdminFetch("/domains");
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      imsError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!canAccessObsDomaines(user)) return;
    refresh();
  }, [refresh, user]);

  const listRows = useMemo(
    () =>
      rows.map((d) => {
        const name = String(d.department || "").trim();
        const abbr = String(d.department_abbr || "").trim();
        let departmentLabel = "—";
        if (abbr && name) departmentLabel = `${abbr} — ${name}`;
        else if (name) departmentLabel = name;
        else if (abbr) departmentLabel = abbr;
        return {
          id: String(d.id),
          title: d.label,
          sub: d.slug,
          department: departmentLabel,
          _raw: d,
        };
      }),
    [rows],
  );

  if (!canAccessObsDomaines(user)) {
    return <p>Accès réservé.</p>;
  }

  return (
    <>
      <Phase1ListPage
        title="Domaines d'action"
        subtitle="Un domaine appartient à un département : seuls les utilisateurs du même département peuvent le voir et le gérer."
        icon={Globe}
        accentColor="#0f766e"
        accentSoft="#ccfbf1"
        backToPath={can(user, "obs:manage") ? "/ims/dashboard" : "/ims/observatoire/politiques"}
        newPath="/ims/observatoire/domaines/new"
        columns={[
          { key: "title", label: "Domaine", render: (row) => <TitleCell title={row.title} sub={row.sub} /> },
          {
            key: "department",
            label: "Département",
            render: (row) => {
              if (row.department && row.department !== "—") return row.department;
              const raw = row._raw || {};
              const name = String(raw.department || "").trim();
              const abbr = String(raw.department_abbr || "").trim();
              if (abbr && name) return `${abbr} — ${name}`;
              if (name) return name;
              if (abbr) return abbr;
              return "—";
            },
          },
        ]}
        items={listRows}
        countLabel="domaines"
        searchKeys={["title", "sub", "department"]}
        emptyHint="Aucun domaine pour votre département. Créez-en un pour rattacher vos politiques et indicateurs."
        showStats={false}
        loading={loading}
        allowEdit
        onEditRow={(row) => navigate(`/ims/observatoire/domaines/${row._raw.id}/edit`)}
        allowDelete
        onDeleteRow={async (row) => {
          try {
            const usage = row._raw.usage;
            await runDelete({
              usage,
              usageTotal: domainUsageTotal(usage),
              blockedMessage: domainUsageLabel,
              blockedTitle: "Impossible de supprimer ce domaine",
              confirmTitle: "Supprimer le domaine",
              confirmLabelText: `le domaine « ${row._raw.label || row.title} »`,
              deleteRequest: () => obsAdminFetch(`/domains/${row._raw.id}`, { method: "DELETE" }),
              onSuccess: () => {
                imsSuccess("Domaine supprimé.");
                refresh();
              },
            });
          } catch (e) {
            imsError(e);
          }
        }}
      />
      {DeleteModal}
    </>
  );
}
