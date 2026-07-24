import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Building2 } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import { can } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import Phase1ListPage, { TitleCell } from "../cncpp/phase1/activities/_shared/Phase1ListPage";
import { ministryUsageLabel, ministryUsageTotal } from "./obsDeleteUi";
import { useObsDeleteModal } from "./useObsDeleteModal";

export default function ObsMinistriesListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const { runDelete, DeleteModal } = useObsDeleteModal();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await obsAdminFetch("/ministries");
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      imsError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (can(user, "obs:manage")) refresh();
  }, [refresh, user]);

  const listRows = useMemo(
    () =>
      rows.map((m) => ({
        id: String(m.id),
        ref: m.abbr,
        title: m.label,
        sub: m.slug,
        _raw: m,
      })),
    [rows],
  );

  if (!can(user, "obs:manage")) return <p>Accès réservé.</p>;

  return (
    <>
      <Phase1ListPage
        title="Ministères"
        subtitle="Porteurs institutionnels pour organiser les politiques publiques sur le portail."
        icon={Building2}
        accentColor="#1d4ed8"
        accentSoft="#dbeafe"
        backToPath="/ims/dashboard"
        newPath="/ims/observatoire/ministeres/new"
        columns={[
          { key: "ref", label: "Sigle" },
          { key: "title", label: "Ministère", render: (r) => <TitleCell title={r.title} sub={r.sub} /> },
        ]}
        items={listRows}
        countLabel="ministères"
        searchKeys={["title", "sub", "ref"]}
        emptyHint="Aucun ministère. Créez-en un pour alimenter le portail public."
        showStats={false}
        loading={loading}
        allowEdit
        onEditRow={(r) => navigate(`/ims/observatoire/ministeres/${r._raw.id}/edit`)}
        allowDelete
        onDeleteRow={async (r) => {
          try {
            const usage = r._raw.usage;
            await runDelete({
              usage,
              usageTotal: ministryUsageTotal(usage),
              blockedMessage: ministryUsageLabel,
              blockedTitle: "Impossible de supprimer ce ministère",
              confirmTitle: "Supprimer le ministère",
              confirmLabelText: `le ministère « ${r._raw.label || r.title} »`,
              deleteRequest: () => obsAdminFetch(`/ministries/${r._raw.id}`, { method: "DELETE" }),
              onSuccess: () => {
                imsSuccess("Ministère supprimé.");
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
