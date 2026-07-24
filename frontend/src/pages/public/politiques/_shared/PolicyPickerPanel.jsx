import PortalScopeExplorer from "./PortalScopeExplorer";

export default function PolicyPickerPanel({
  scopeLabel,
  scopeTitle,
  scopeIcon,
  policies = [],
  buildPolicyHref,
  backTo,
  backLabel = "Retour",
}) {
  const cards = policies.map((p) => ({
    key: p.slug || p.id,
    href: buildPolicyHref(p),
    title: p.title,
    subtitle: "Indicateurs, documents et analyses régionales",
    icon: "policy",
  }));

  return (
    <PortalScopeExplorer
      eyebrow={scopeLabel}
      title={scopeTitle}
      lead="Sélectionnez une fiche pour consulter les indicateurs de performance, les documents de référence et les analyses territoriales."
      backTo={backTo}
      backLabel={backLabel}
      statPills={[
        { icon: scopeIcon || "policy", label: `${policies.length} fiche${policies.length > 1 ? "s" : ""}` },
      ]}
      items={cards}
      emptyTitle="Aucune politique publiée"
      emptyMessage="Les fiches de ce périmètre seront bientôt disponibles."
      searchPlaceholder={policies.length >= 5 ? "Rechercher une politique…" : undefined}
      listLabel="Politiques publiques"
      cardCta="Consulter la fiche"
    />
  );
}
