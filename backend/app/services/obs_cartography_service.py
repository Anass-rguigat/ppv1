"""Assemblage public et CRUD admin — cartographie liée aux domaines d'action."""

from __future__ import annotations

from datetime import datetime, timezone

from app.extensions import db
from app.models.observatoire import ObsCartographyNode, ObsDomain
from app.services.obs_cartography_constants import CARTOGRAPHY_STATIC_CONFIG
from app.services.obs_portal_content_service import portal_config_for_tool


def _utcnow():
    return datetime.now(timezone.utc)


def _active_nodes(obs_domain_id: int) -> list[ObsCartographyNode]:
    return (
        ObsCartographyNode.query.filter_by(obs_domain_id=obs_domain_id)
        .order_by(ObsCartographyNode.id)
        .all()
    )


def obs_domain_has_cartography_data(domain: ObsDomain) -> bool:
    if not domain:
        return False
    return any(n.parent_id is None for n in _active_nodes(domain.id))


def _serialize_node_tree(nodes: list[ObsCartographyNode]) -> list[dict]:
    by_parent: dict[int | None, list[ObsCartographyNode]] = {}
    for node in nodes:
        by_parent.setdefault(node.parent_id, []).append(node)

    def build(parent_id: int | None) -> list[dict]:
        out = []
        for n in sorted(by_parent.get(parent_id, []), key=lambda x: x.id):
            out.append(
                {
                    "id": f"node-{n.id}",
                    "nodeId": n.id,
                    "label": n.label,
                    "description": n.description,
                    "children": build(n.id),
                }
            )
        return out

    return build(None)


def _count_levels(nodes: list[dict], depth: int = 1, counts: dict[int, int] | None = None) -> dict[int, int]:
    counts = counts or {}
    for n in nodes:
        counts[depth] = counts.get(depth, 0) + 1
        _count_levels(n.get("children") or [], depth + 1, counts)
    return counts


def _level_counts_payload(counts: dict[int, int]) -> list[dict]:
    if not counts:
        return []
    max_level = max(counts)
    return [{"level": lvl, "count": counts.get(lvl, 0)} for lvl in range(1, max_level + 1)]


def _compute_stats_for_tree(root_nodes: list[dict]) -> dict:
    counts = _count_levels(root_nodes)
    return {"levelCounts": _level_counts_payload(counts)}


def _domains_with_cartography() -> list[ObsDomain]:
    id_rows = (
        db.session.query(ObsCartographyNode.obs_domain_id)
        .filter(ObsCartographyNode.parent_id.is_(None))
        .distinct()
        .all()
    )
    id_list = [row[0] for row in id_rows]
    if not id_list:
        return []
    return (
        ObsDomain.query.filter(ObsDomain.id.in_(id_list)).order_by(ObsDomain.label).all()
    )


def build_cartography_payload() -> dict:
    static = CARTOGRAPHY_STATIC_CONFIG
    root_label = static["root_label"]
    root_color = static["root_color_hex"]
    portal_config = portal_config_for_tool("cartographie")

    domains = _domains_with_cartography()
    domain_nodes = []
    domain_options = []
    stats_by_domain: dict[str, dict] = {}

    for d in domains:
        if not obs_domain_has_cartography_data(d):
            continue
        slug = d.slug
        nodes = _active_nodes(d.id)
        tree_nodes = _serialize_node_tree(nodes)
        domain_nodes.append(
            {
                "id": slug,
                "slug": slug,
                "obsDomainId": d.id,
                "label": d.label,
                "children": tree_nodes,
            }
        )
        domain_options.append({"id": slug, "slug": slug, "label": d.label, "obsDomainId": d.id})
        stats_by_domain[slug] = _compute_stats_for_tree(tree_nodes)

    default_domain_id = domain_options[0]["id"] if domain_options else None
    default_stats = stats_by_domain.get(default_domain_id or "", {"levelCounts": []})

    branch_summaries = []
    for dn in domain_nodes:
        slug = dn["slug"]
        levels = stats_by_domain.get(slug, {}).get("levelCounts") or []
        branch_summaries.append(
            {
                "domainLabel": dn["label"],
                "levelCounts": levels,
            }
        )

    return {
        "config": portal_config,
        "stats": default_stats,
        "statsByDomain": stats_by_domain,
        "tree": {
            "id": "root",
            "label": root_label,
            "color": root_color,
            "children": domain_nodes,
        },
        "domainOptions": domain_options,
        "defaultDomainId": default_domain_id,
        "branchSummaries": branch_summaries,
    }


def serialize_cartography_entry(domain: ObsDomain) -> dict:
    return {
        "obs_domain_id": domain.id,
        "slug": domain.slug,
        "label": domain.label,
        "has_data": obs_domain_has_cartography_data(domain),
    }


def nodes_admin_tree(obs_domain_id: int) -> list[dict]:
    return _serialize_node_tree(_active_nodes(obs_domain_id))


def _save_node_tree(
    obs_domain_id: int, nodes: list[dict], parent_id: int | None = None
) -> None:
    for node in nodes or []:
        label = (node.get("label") or "").strip()
        if not label:
            continue
        node_id = node.get("nodeId") or node.get("id")
        row = None
        if isinstance(node_id, int):
            row = ObsCartographyNode.query.filter_by(id=node_id, obs_domain_id=obs_domain_id).first()
        elif isinstance(node_id, str) and node_id.startswith("node-"):
            try:
                row = ObsCartographyNode.query.filter_by(
                    id=int(node_id.replace("node-", "")), obs_domain_id=obs_domain_id
                ).first()
            except ValueError:
                row = None
        if not row:
            row = ObsCartographyNode(obs_domain_id=obs_domain_id, parent_id=parent_id)
            db.session.add(row)
        row.parent_id = parent_id
        row.label = label
        row.description = node.get("description")
        row.updated_at = _utcnow()
        db.session.flush()
        _save_node_tree(obs_domain_id, node.get("children") or [], row.id)


def save_cartography_tree(obs_domain_id: int, nodes: list[dict]) -> ObsDomain:
    domain = ObsDomain.query.get_or_404(obs_domain_id)
    ObsCartographyNode.query.filter_by(obs_domain_id=obs_domain_id).delete(synchronize_session=False)
    db.session.flush()
    _save_node_tree(obs_domain_id, nodes or [], None)
    domain.updated_at = _utcnow()
    db.session.flush()
    return domain


def cartography_admin_detail(obs_domain_id: int) -> dict | None:
    domain = ObsDomain.query.get(obs_domain_id)
    if not domain:
        return None
    return {
        **serialize_cartography_entry(domain),
        "nodes": nodes_admin_tree(obs_domain_id),
    }


def list_available_obs_domains_for_cartography() -> list[dict]:
    used_ids = {
        row[0]
        for row in db.session.query(ObsCartographyNode.obs_domain_id)
        .filter(ObsCartographyNode.parent_id.is_(None))
        .distinct()
        .all()
    }
    domains = ObsDomain.query.order_by(ObsDomain.label).all()
    return [
        {"id": d.id, "slug": d.slug, "label": d.label, "already_used": d.id in used_ids}
        for d in domains
    ]


def create_cartography_entry(data: dict) -> ObsDomain:
    obs_domain_id = data.get("obs_domain_id")
    if not obs_domain_id:
        raise ValueError("Domaine d'action requis")
    domain = ObsDomain.query.get(int(obs_domain_id))
    if not domain:
        raise ValueError("Domaine d'action introuvable")
    if obs_domain_has_cartography_data(domain):
        raise ValueError("Ce domaine d'action possède déjà une cartographie")
    nodes = data.get("nodes") or []
    if not nodes:
        raise ValueError("Au moins un nœud de niveau 1 est requis")
    save_cartography_tree(domain.id, nodes)
    return domain


def update_cartography_entry(obs_domain_id: int, data: dict) -> ObsDomain:
    domain = ObsDomain.query.get_or_404(obs_domain_id)
    if "nodes" in data:
        save_cartography_tree(obs_domain_id, data.get("nodes") or [])
    domain.updated_at = _utcnow()
    db.session.flush()
    return domain


def delete_cartography_entry(obs_domain_id: int) -> None:
    ObsCartographyNode.query.filter_by(obs_domain_id=obs_domain_id).delete(synchronize_session=False)
    db.session.flush()
