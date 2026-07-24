import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Newspaper } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import { can } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import Phase1ListPage, { TitleCell } from "../cncpp/phase1/activities/_shared/Phase1ListPage";
import { useObsDeleteModal } from "./useObsDeleteModal";

export default function ObsPortalNewsListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const { runDelete, DeleteModal } = useObsDeleteModal();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await obsAdminFetch("/portal-news");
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
      rows.map((r) => ({
        id: String(r.id),
        title: r.title,
        sub: r.resource_type === "document" ? "Document PDF" : r.external_url || "Lien",
        date_label: r.date_label,
        resource_type: r.resource_type === "document" ? "Document" : "Lien",
        _raw: r,
      })),
    [rows],
  );

  if (!can(user, "obs:manage")) {
    return <p>Accès réservé aux administrateurs.</p>;
  }

  return (
    <>
      <Phase1ListPage
        title="Actualités & ressources"
        subtitle="Carousel de la page d'accueil publique — date, titre, image et lien ou document."
        icon={Newspaper}
        accentColor="#0369a1"
        accentSoft="#e0f2fe"
        backToPath="/ims/dashboard"
        newPath="/ims/observatoire/actualites/new"
        columns={[
          { key: "title", label: "Titre", render: (row) => <TitleCell title={row.title} sub={row.sub} /> },
          { key: "date_label", label: "Date" },
          { key: "resource_type", label: "Type" },
        ]}
        items={listRows}
        countLabel="actualités"
        searchKeys={["title", "sub", "date_label", "resource_type"]}
        emptyHint="Aucune actualité. Créez-en une pour alimenter le carousel."
        showStats={false}
        loading={loading}
        allowEdit
        onEditRow={(row) => navigate(`/ims/observatoire/actualites/${row._raw.id}/edit`)}
        allowDelete
        onDeleteRow={async (row) => {
          try {
            await runDelete({
              confirmTitle: "Supprimer l'actualité",
              confirmLabelText: `l'actualité « ${row._raw.title || row.title} »`,
              deleteRequest: () => obsAdminFetch(`/portal-news/${row._raw.id}`, { method: "DELETE" }),
              onSuccess: () => {
                imsSuccess("Actualité supprimée.");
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
