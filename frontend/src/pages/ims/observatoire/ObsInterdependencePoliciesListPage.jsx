import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GitBranch } from "lucide-react";
import { useAuth } from "../../../ims/AuthContext";
import { can } from "../../../ims/access";
import { imsError, imsSuccess } from "../../../ims/notify";
import { obsAdminFetch } from "../../../ims/obsApi";
import Phase1ListPage, { TitleCell } from "../cncpp/phase1/activities/_shared/Phase1ListPage";
import { useObsDeleteModal } from "./useObsDeleteModal";

const COLUMNS = [
  { key: "ref", label: "Réf.", tdStyle: { fontFamily: "monospace", fontSize: 12, color: "#64748b" } },
  { key: "title", label: "Politique publique", render: (row) => <TitleCell title={row.title} sub={row.sub} /> },
  { key: "domains", label: "Domaines", render: (row) => row.domains || "—" },
  { key: "entries", label: "Lignes", tdStyle: { fontVariantNumeric: "tabular-nums" } },
];

export default function ObsInterdependencePoliciesListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const { runDelete, DeleteModal } = useObsDeleteModal();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await obsAdminFetch("/interdependences/policies");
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
      rows.map((p) => ({
        id: String(p.obs_policy_id),
        ref: `PP-${p.obs_policy_id}`,
        title: p.title,
        sub: p.slug,
        domains: (p.domain_labels || []).join(", "),
        entries: p.entry_count ?? 0,
        _raw: p,
      })),
    [rows],
  );

  if (!can(user, "obs:manage")) {
    return <p>Accès réservé aux administrateurs.</p>;
  }

  return (
    <>
      <Phase1ListPage
        title="Matrice des interdépendances"
        subtitle="Structurez les interdépendances entre politiques publiques pour la matrice interactive du portail."
        icon={GitBranch}
        accentColor="#1e3a8a"
        accentSoft="#eff6ff"
        backToPath="/ims/dashboard"
        newPath="/ims/observatoire/interdependances/politiques/new"
        columns={COLUMNS}
        items={listRows}
        countLabel="politiques avec matrice"
        searchKeys={["title", "sub", "ref", "domains"]}
        emptyHint="Aucune matrice. Choisissez une politique publique existante pour commencer."
        showStats={false}
        loading={loading}
        onEditRow={(row) => navigate(`/ims/observatoire/interdependances/politiques/${row._raw.obs_policy_id}/edit`)}
        allowDelete
        onDeleteRow={async (row) => {
          try {
            await runDelete({
              usageTotal: 0,
              confirmTitle: "Supprimer la matrice",
              confirmLabelText: `la matrice de « ${row.title} »`,
              deleteRequest: () =>
                obsAdminFetch(`/interdependences/policies/${row._raw.obs_policy_id}`, { method: "DELETE" }),
              onSuccess: () => {
                imsSuccess("Matrice supprimée pour cette politique.");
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
