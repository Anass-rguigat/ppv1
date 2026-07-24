/** Convertit l'arbre admin (label + children) en structure mind map publique. */
export function adminNodesToMindMapTree(nodes, pathPrefix = "p") {
  return (nodes || [])
    .filter((n) => (n.label || "").trim())
    .map((n, i) => {
      const id = `${pathPrefix}-${i}`;
      return {
        id,
        label: n.label.trim(),
        children: adminNodesToMindMapTree(n.children || [], id),
      };
    });
}

/** Identifiant mind map pour un chemin d'édition admin (aligné sur adminNodesToMindMapTree). */
export function pathToMindMapId(path, nodes) {
  if (!path?.length) return "preview-domain";

  let current = nodes;
  let prefix = "p";

  for (let depth = 0; depth < path.length; depth += 1) {
    const idx = path[depth];
    const node = current?.[idx];
    if (!node) break;

    const label = (node.label || "").trim();
    if (!label) {
      return prefix === "p" ? "preview-domain" : prefix;
    }

    let labeledIdx = 0;
    for (let j = 0; j < idx; j += 1) {
      if ((current[j]?.label || "").trim()) labeledIdx += 1;
    }

    prefix = `${prefix}-${labeledIdx}`;
    current = node.children || [];
  }

  return prefix === "p" ? "preview-domain" : prefix;
}

/** Retourne l'id mind map le plus pertinent pour le nœud en cours d'édition. */
export function resolveFocusMindMapId(path, nodes) {
  if (!path?.length) return "preview-domain";

  let current = nodes;
  for (let i = 0; i < path.length; i += 1) {
    const idx = path[i];
    const node = current?.[idx];
    if (!node) {
      return i === 0 ? "preview-domain" : pathToMindMapId(path.slice(0, i), nodes);
    }
    if (i === path.length - 1) {
      if ((node.label || "").trim()) return pathToMindMapId(path, nodes);
      if (path.length === 1) return "preview-domain";
      return pathToMindMapId(path.slice(0, -1), nodes);
    }
    current = node.children || [];
  }

  return "preview-domain";
}

export function buildPreviewDomainNode(domainLabel, nodes) {
  const children = adminNodesToMindMapTree(nodes);
  const label = (domainLabel || "").trim();
  if (!label && children.length === 0) return null;
  return {
    id: "preview-domain",
    label: label || "Domaine d'action",
    children,
  };
}

export function countLabeledNodes(nodes) {
  let n = 0;
  function walk(list) {
    for (const node of list || []) {
      if ((node.label || "").trim()) n += 1;
      walk(node.children);
    }
  }
  walk(nodes);
  return n;
}
