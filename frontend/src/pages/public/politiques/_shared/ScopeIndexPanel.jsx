import PortalScopeExplorer from "./PortalScopeExplorer";

function policyCountLabel(n) {
  if (n === 1) return "1 politique publique rattachée";
  return `${n} politiques publiques rattachées`;
}

export default function ScopeIndexPanel({
  scopeLabel,
  scopeTitle,
  scopeTitleAccent,
  scopeLead,
  items = [],
  buildItemHref,
  getItemTitle,
  getItemSubtitle,
  getItemIcon,
  getItemBadge,
  emptyMessage,
  searchPlaceholder,
}) {
  const cards = items.map((item) => ({
    key: item.key,
    href: buildItemHref(item),
    title: getItemTitle(item),
    subtitle: getItemSubtitle?.(item) || policyCountLabel(item.policies?.length || 0),
    icon: getItemIcon(item),
    badge: getItemBadge?.(item),
  }));

  return (
    <PortalScopeExplorer
      eyebrow={scopeLabel}
      title={scopeTitle}
      titleAccent={scopeTitleAccent}
      lead={scopeLead}
      statPills={[
        {
          icon: "grid_view",
          label: `${items.length} ${items.length === 1 ? "entrée" : "entrées"}`,
        },
      ]}
      items={cards}
      emptyTitle="Aucun élément disponible"
      emptyMessage={emptyMessage}
      searchPlaceholder={searchPlaceholder}
      listLabel=""
      cardCta="Explorer"
    />
  );
}
