import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import { can } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import Phase1ListPage, { TitleCell } from "../cncpp/phase1/activities/_shared/Phase1ListPage";
import { yearUsageLabel, yearUsageTotal } from "./obsDeleteUi";
import { useObsDeleteModal } from "./useObsDeleteModal";

export default function ObsYearsListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const { runDelete, DeleteModal } = useObsDeleteModal();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await obsAdminFetch("/reference-years");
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
      rows.map((y) => ({
        id: String(y.id),
        ref: y.is_default ? "Défaut" : "—",
        title: String(y.year),
        sub: y.is_default
          ? "Année affichée par défaut sur le portail public"
          : "Année de référence",
        _raw: y,
      })),
    [rows],
  );

  if (!can(user, "obs:manage")) return <p>Accès réservé.</p>;

  return (
    <>
      <Phase1ListPage
        title="Années de référence"
        subtitle="Sélecteur d'année sur les fiches politique et le portail public — une seule année peut être « par défaut »."
        icon={Calendar}
        accentColor="#7c3aed"
        accentSoft="#ede9fe"
        backToPath="/ims/dashboard"
        newPath="/ims/observatoire/annees/new"
        columns={[
          { key: "title", label: "Année", render: (r) => <TitleCell title={r.title} sub={r.sub} /> },
          { key: "ref", label: "Statut" },
        ]}
        items={listRows}
        countLabel="années"
        searchKeys={["title", "sub", "ref"]}
        emptyHint="Aucune année. Créez-en une ou lancez l'import de démonstration."
        showStats={false}
        loading={loading}
        allowEdit
        onEditRow={(r) => navigate(`/ims/observatoire/annees/${r._raw.id}/edit`)}
        allowDelete
        onDeleteRow={async (r) => {
          try {
            const detail = await obsAdminFetch(`/reference-years/${r._raw.id}`);
            const usage = detail.usage;
            await runDelete({
              usage,
              usageTotal: yearUsageTotal(usage),
              blockedMessage: yearUsageLabel,
              blockedTitle: "Impossible de supprimer cette année",
              confirmTitle: "Supprimer l'année",
              confirmLabelText: `l'année ${detail.year}`,
              deleteRequest: () =>
                obsAdminFetch(`/reference-years/${r._raw.id}`, { method: "DELETE" }),
              onSuccess: () => {
                imsSuccess("Année supprimée.");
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
