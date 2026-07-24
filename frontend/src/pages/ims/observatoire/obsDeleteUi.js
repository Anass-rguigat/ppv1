/** Messages d'utilisation pour la suppression CMS observatoire. */

function policyNames(list) {
  return (list || []).map((p) => p.title || p.slug || `#${p.id}`);
}

function extendedUsageParts(usage, entityLabel) {
  const parts = [];
  if (usage.policies) {
    const names = policyNames(usage.policy_list);
    parts.push(
      names.length
        ? `${usage.policies} fiche(s) politique publique : ${names.join(", ")}`
        : `${usage.policies} fiche(s) politique publique`,
    );
  }
  if (usage.cartography_nodes) {
    parts.push(
      usage.cartography_nodes === 1
        ? "1 nœud de cartographie"
        : `${usage.cartography_nodes} nœuds de cartographie`,
    );
  }
  if (usage.cartography) {
    const names = policyNames(usage.cartography_policies);
    parts.push(
      names.length
        ? `${usage.cartography} fiche(s) avec cartographie : ${names.join(", ")}`
        : `${usage.cartography} fiche(s) avec cartographie`,
    );
  }
  if (usage.interdependence) {
    const names = policyNames(usage.interdependence_policies);
    parts.push(
      names.length
        ? `${usage.interdependence} fiche(s) avec interdépendances : ${names.join(", ")}`
        : `${usage.interdependence} fiche(s) avec interdépendances`,
    );
  }
  if (usage.stakeholder) {
    const names = policyNames(usage.stakeholder_policies);
    parts.push(
      names.length
        ? `${usage.stakeholder} fiche(s) avec parties prenantes : ${names.join(", ")}`
        : `${usage.stakeholder} fiche(s) avec parties prenantes`,
    );
  }
  if (usage.risk) {
    const names = policyNames(usage.risk_policies);
    parts.push(
      names.length
        ? `${usage.risk} fiche(s) avec risques : ${names.join(", ")}`
        : `${usage.risk} fiche(s) avec risques`,
    );
  }
  return parts.length
    ? `${parts.join(" ; ")}. Supprimez ces données avant de supprimer ${entityLabel}.`
    : null;
}

export function yearUsageTotal(usage) {
  if (!usage) return 0;
  return usage.policies ?? 0;
}

export function yearUsageLabel(usage) {
  if (!usage) return null;
  const count = usage.policies ?? 0;
  if (!count) return "Aucune fiche politique publique n'utilise cette année.";
  const names = policyNames(usage.policy_list);
  const policyLine = names.length
    ? `Fiches concernées : ${names.join(", ")}.`
    : `${count} fiche(s) politique publique utilisent cette année.`;
  return `${policyLine} Supprimez d'abord ces fiches avant de supprimer l'année.`;
}

export function domainUsageTotal(usage) {
  if (!usage) return 0;
  return (
    (usage.policies ?? 0) +
    (usage.cartography_nodes ?? 0) +
    (usage.interdependence ?? 0) +
    (usage.stakeholder ?? 0) +
    (usage.risk ?? 0)
  );
}

export function domainUsageLabel(usage) {
  if (!usage) return null;
  if (!domainUsageTotal(usage)) {
    return "Aucune fiche politique publique ni donnée associée n'utilise ce domaine.";
  }
  return extendedUsageParts(usage, "le domaine");
}

export function ministryUsageTotal(usage) {
  if (!usage) return 0;
  return (
    (usage.policies ?? 0) +
    (usage.cartography ?? 0) +
    (usage.interdependence ?? 0) +
    (usage.stakeholder ?? 0) +
    (usage.risk ?? 0)
  );
}

export function ministryUsageLabel(usage) {
  if (!usage) return null;
  if (!ministryUsageTotal(usage)) {
    return "Aucune fiche politique publique ni donnée associée n'utilise ce ministère.";
  }
  return extendedUsageParts(usage, "le ministère");
}

export function policyUsageTotal(usage) {
  if (!usage) return 0;
  return (
    (usage.cartography ?? 0) +
    (usage.interdependence ?? 0) +
    (usage.stakeholder ?? 0) +
    (usage.risk ?? 0)
  );
}

export function policyUsageLabel(usage) {
  if (!usage) return null;
  if (!policyUsageTotal(usage)) {
    return "Aucune donnée de cartographie, interdépendances, parties prenantes ou risques n'est liée à cette fiche.";
  }
  const parts = [];
  if (usage.cartography) {
    parts.push("des données de cartographie via le domaine d'action associé");
  }
  if (usage.interdependence) {
    parts.push(
      usage.interdependence === 1
        ? "1 entrée d'interdépendances"
        : `${usage.interdependence} entrées d'interdépendances`,
    );
  }
  if (usage.stakeholder) {
    parts.push(
      usage.stakeholder === 1
        ? "1 entrée de parties prenantes"
        : `${usage.stakeholder} entrées de parties prenantes`,
    );
  }
  if (usage.risk) {
    parts.push(
      usage.risk === 1 ? "1 entrée de risques" : `${usage.risk} entrées de risques`,
    );
  }
  return `${parts.join(" ; ")}. Supprimez ces données avant de supprimer la fiche.`;
}

export function affiliationUsageLabel(usage, entityLabel) {
  if (!usage) return null;
  const count = usage.policies || 0;
  if (!count) return `Aucune fiche politique publique n'est rattachée à ce ${entityLabel}.`;
  const names = policyNames(usage.policy_list);
  const policyLine = names.length
    ? `Fiches concernées : ${names.join(", ")}.`
    : `${count} fiche(s) politique publique sont rattachées.`;
  return `${policyLine} Supprimez ces fiches avant de supprimer ce ${entityLabel}.`;
}
