import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Map } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import { can } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import Phase1ListPage, { TitleCell } from "../cncpp/phase1/activities/_shared/Phase1ListPage";
import { useObsDeleteModal } from "./useObsDeleteModal";

const COLUMNS = [
  { key: "ref", label: "Réf.", tdStyle: { fontFamily: "monospace", fontSize: 12, color: "#64748b" } },
  { key: "title", label: "Domaine d'action", render: (row) => <TitleCell title={row.title} sub={row.sub} /> },
];

export default function ObsCartographyDomainsListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const { runDelete, DeleteModal } = useObsDeleteModal();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await obsAdminFetch("/cartography/domains");
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      imsError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!can(user, "obs:manage")) return;
    refresh();
  }, [refresh, user]);

  const listRows = useMemo(
    () =>
      rows.map((d) => ({
        id: String(d.obs_domain_id),
        ref: `DOM-${d.obs_domain_id}`,
        title: d.label,
        sub: d.slug,
        _raw: d,
      })),
    [rows],
  );

  if (!can(user, "obs:manage")) {
    return <p>Accès réservé aux administrateurs.</p>;
  }

  return (
    <>
      <Phase1ListPage
        title="Cartographie des politiques publiques"
        subtitle="Structurez les politiques publiques par domaine d'action pour la cartographie interactive du portail."
        icon={Map}
        accentColor="#065f46"
        accentSoft="#ecfdf5"
        backToPath="/ims/dashboard"
        newPath="/ims/observatoire/cartographie/domaines/new"
        columns={COLUMNS}
        items={listRows}
        countLabel="domaines avec cartographie"
        searchKeys={["title", "sub", "ref"]}
        emptyHint="Aucune cartographie. Choisissez un domaine d'action existant pour commencer."
        showStats={false}
        loading={loading}
        onEditRow={(row) => navigate(`/ims/observatoire/cartographie/domaines/${row._raw.obs_domain_id}/edit`)}
        allowDelete
        onDeleteRow={async (row) => {
          try {
            await runDelete({
              usageTotal: 0,
              confirmTitle: "Supprimer la cartographie",
              confirmLabelText: `la cartographie du domaine « ${row.title} »`,
              deleteRequest: () =>
                obsAdminFetch(`/cartography/domains/${row._raw.obs_domain_id}`, { method: "DELETE" }),
              onSuccess: () => {
                imsSuccess("Cartographie supprimée pour ce domaine.");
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
