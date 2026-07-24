"""Assemblage public et CRUD admin — matrice parties prenantes par fiche politique."""

from __future__ import annotations

from datetime import datetime, timezone

from app.extensions import db
from app.models.entities import PartiePrenanteSubmission
from app.models.observatoire import (
    ObsDomain,
    ObsPolicy,
    ObsPolicyDomainLink,
    ObsPolicyStakeholderEntry,
)
from app.services.obs_cncpp_public_helpers import (
    cncpp_policy_key,
    finalize_nav_domains,
    implication_to_ring_level,
    load_politique,
    merge_policy_into_nav,
    obs_policy_for_politique,
    parse_cncpp_policy_key,
    politique_display_title,
    politique_domain,
    prefer_cncpp_nav_defaults,
    serialize_cms_policy_option,
    serialize_cncpp_policy_option,
)
from app.services.obs_stakeholder_constants import VALID_RING_LEVELS
from app.services.obs_portal_content_service import portal_config_for_tool
from app.services.observatoire_service import _active


def _utcnow():
    return datetime.now(timezone.utc)


def _serialize_entry(row: ObsPolicyStakeholderEntry) -> dict:
    return {
        "id": row.id,
        "ringLevel": row.ring_level,
        "actorCode": row.actor_code,
        "description": row.description,
        "sortOrder": row.sort_order,
    }


def _policy_belongs_to_domain(policy_id: int, domain_id: int) -> bool:
    link = ObsPolicyDomainLink.query.filter_by(policy_id=policy_id, domain_id=domain_id).first()
    if link:
        return True
    policy = ObsPolicy.query.get(policy_id)
    return bool(policy and policy.domain_id == domain_id)


def _policies_for_domain(domain_id: int, *, only_with_matrix: bool = False) -> list[ObsPolicy]:
    q = (
        _active(
            ObsPolicy.query.join(ObsPolicyDomainLink).filter(ObsPolicyDomainLink.domain_id == domain_id),
            ObsPolicy,
        )
        .order_by(ObsPolicyDomainLink.sort_order, ObsPolicy.title)
    )
    policies = q.all()
    if not only_with_matrix:
        return policies
    ids_with = {
        row[0]
        for row in db.session.query(ObsPolicyStakeholderEntry.obs_policy_id).distinct().all()
    }
    return [p for p in policies if p.id in ids_with]


def policy_has_stakeholder_data(policy: ObsPolicy) -> bool:
    if not policy:
        return False
    return (
        ObsPolicyStakeholderEntry.query.filter_by(obs_policy_id=policy.id).first() is not None
    )


def _domains_with_stakeholder() -> list[ObsDomain]:
    policy_ids = {
        row[0]
        for row in db.session.query(ObsPolicyStakeholderEntry.obs_policy_id).distinct().all()
    }
    if not policy_ids:
        return []
    domain_ids = set()
    for pid in policy_ids:
        for link in ObsPolicyDomainLink.query.filter_by(policy_id=pid).all():
            domain_ids.add(link.domain_id)
        policy = ObsPolicy.query.get(pid)
        if policy and policy.domain_id:
            domain_ids.add(policy.domain_id)
    if not domain_ids:
        return []
    return (
        ObsDomain.query.filter(ObsDomain.id.in_(domain_ids)).order_by(ObsDomain.label).all()
    )


def _serialize_policy_option(p: ObsPolicy) -> dict:
    return serialize_cms_policy_option(p)


def cncpp_party_to_public_entry(raw: dict, *, entry_id, sort_order: int) -> dict | None:
    if not isinstance(raw, dict):
        return None
    actor = str(raw.get("actorCode") or raw.get("nom") or "").strip()
    ring = raw.get("ringLevel") or raw.get("ring_level")
    if ring is not None and not isinstance(ring, int):
        try:
            ring = int(ring)
        except (TypeError, ValueError):
            ring = implication_to_ring_level(ring)
    if not isinstance(ring, int):
        ring = implication_to_ring_level(raw.get("implication"))
    if not actor or ring not in VALID_RING_LEVELS:
        return None
    description = raw.get("description")
    if description is None:
        description = raw.get("contributions")
    if description is not None:
        description = str(description).strip() or None
    return {
        "id": entry_id,
        "ringLevel": ring,
        "actorCode": actor,
        "description": description,
        "sortOrder": sort_order,
    }


def _published_cncpp_pp_submissions() -> list[PartiePrenanteSubmission]:
    return (
        PartiePrenanteSubmission.query.filter(
            PartiePrenanteSubmission.status == "published",
            PartiePrenanteSubmission.deleted_at.is_(None),
        )
        .order_by(PartiePrenanteSubmission.id.desc())
        .all()
    )


def _cncpp_entries_for_submission(sub: PartiePrenanteSubmission) -> list[dict]:
    payload = sub.payload if isinstance(sub.payload, dict) else {}
    rows = payload.get("parties") if isinstance(payload.get("parties"), list) else []
    out = []
    for idx, raw in enumerate(rows):
        entry = cncpp_party_to_public_entry(
            raw,
            entry_id=f"cncpp-pp-{sub.id}-{idx}",
            sort_order=idx,
        )
        if entry:
            out.append(entry)
    return out


def _rings_from_public_entries(entries: list[dict]) -> tuple[dict, dict]:
    rings = {1: [], 2: [], 3: [], 4: []}
    descriptions: dict[str, str] = {}
    for row in entries:
        level = row.get("ringLevel")
        code = str(row.get("actorCode") or "").strip()
        if level in rings and code:
            rings[level].append(code)
        desc = row.get("description")
        if code and desc:
            descriptions[code] = str(desc)
    return rings, descriptions


def build_stakeholder_navigation_payload() -> dict:
    domains_by_id: dict[int, dict] = {}

    for d in _domains_with_stakeholder():
        policies = _policies_for_domain(d.id, only_with_matrix=True)
        for p in policies:
            merge_policy_into_nav(domains_by_id, d, _serialize_policy_option(p))

    cms_politique_ids = {
        p.politique_publique_id
        for p in _policies_with_stakeholder()
        if p.politique_publique_id
    }

    for sub in _published_cncpp_pp_submissions():
        entries = _cncpp_entries_for_submission(sub)
        if not entries:
            continue
        pol = load_politique(sub.politique_publique_id)
        domain = politique_domain(pol)
        if not domain:
            continue
        linked_obs = obs_policy_for_politique(sub.politique_publique_id)
        if linked_obs and policy_has_stakeholder_data(linked_obs):
            if sub.politique_publique_id in cms_politique_ids:
                continue
            merge_policy_into_nav(domains_by_id, domain, _serialize_policy_option(linked_obs))
            continue
        if linked_obs:
            merge_policy_into_nav(domains_by_id, domain, _serialize_policy_option(linked_obs))
            continue
        merge_policy_into_nav(
            domains_by_id,
            domain,
            serialize_cncpp_policy_option(sub.id, politique_display_title(pol)),
        )

    domains_out = finalize_nav_domains(domains_by_id)
    default_domain_id, default_policy_id = prefer_cncpp_nav_defaults(domains_out)

    return {
        "config": portal_config_for_tool("parties-prenantes"),
        "domains": domains_out,
        "defaultDomainId": default_domain_id,
        "defaultPolicyId": default_policy_id,
    }


def _rings_from_entries(entries: list[ObsPolicyStakeholderEntry]) -> tuple[dict, dict]:
    rings = {1: [], 2: [], 3: [], 4: []}
    descriptions: dict[str, str] = {}
    for row in entries:
        if row.ring_level in rings:
            rings[row.ring_level].append(row.actor_code)
        if row.description:
            descriptions[row.actor_code] = row.description
    return rings, descriptions


def _matrix_from_public_entries(policy_id, policy_slug, policy_title, entries: list[dict], *, source: str) -> dict:
    rings, descriptions = _rings_from_public_entries(entries)
    return {
        "policyId": policy_id,
        "policySlug": policy_slug,
        "policyTitle": policy_title,
        "primarie": rings[1],
        "secondaire": rings[2],
        "tertiaire": rings[3],
        "outer": rings[4],
        "actorDescriptions": descriptions,
        "entries": entries,
        "source": source,
    }


def build_stakeholder_matrix_payload(policy_key) -> dict | None:
    cncpp_id = parse_cncpp_policy_key(policy_key)
    if cncpp_id is not None:
        sub = PartiePrenanteSubmission.query.filter_by(
            id=cncpp_id, status="published", deleted_at=None
        ).first()
        if not sub:
            return None
        entries = _cncpp_entries_for_submission(sub)
        if not entries:
            return None
        pol = load_politique(sub.politique_publique_id)
        return _matrix_from_public_entries(
            cncpp_policy_key(sub.id),
            cncpp_policy_key(sub.id),
            politique_display_title(pol),
            entries,
            source="cncpp",
        )

    try:
        policy_id = int(policy_key)
    except (TypeError, ValueError):
        return None

    policy = _active(ObsPolicy.query).filter(ObsPolicy.id == policy_id).first()
    if not policy:
        return None

    cms_rows = (
        ObsPolicyStakeholderEntry.query.filter_by(obs_policy_id=policy_id)
        .order_by(
            ObsPolicyStakeholderEntry.ring_level,
            ObsPolicyStakeholderEntry.sort_order,
            ObsPolicyStakeholderEntry.id,
        )
        .all()
    )
    entries = [_serialize_entry(e) for e in cms_rows]

    if policy.politique_publique_id:
        seen = {(e["actorCode"].casefold(), e["ringLevel"]) for e in entries}
        for sub in _published_cncpp_pp_submissions():
            if sub.politique_publique_id != policy.politique_publique_id:
                continue
            for e in _cncpp_entries_for_submission(sub):
                key = (e["actorCode"].casefold(), e["ringLevel"])
                if key in seen:
                    continue
                seen.add(key)
                entries.append(e)

    if not entries:
        return None

    return _matrix_from_public_entries(
        policy.id,
        policy.slug,
        policy.title,
        entries,
        source="cms",
    )


def serialize_stakeholder_list_row(policy: ObsPolicy) -> dict:
    domain_labels = []
    for link in ObsPolicyDomainLink.query.filter_by(policy_id=policy.id).order_by(ObsPolicyDomainLink.sort_order):
        if link.domain:
            domain_labels.append(link.domain.label)
    if policy.domain and policy.domain.label not in domain_labels:
        domain_labels.insert(0, policy.domain.label)
    entry_count = ObsPolicyStakeholderEntry.query.filter_by(obs_policy_id=policy.id).count()
    return {
        "obs_policy_id": policy.id,
        "slug": policy.slug,
        "title": policy.title,
        "domain_labels": domain_labels,
        "entry_count": entry_count,
        "has_data": entry_count > 0,
    }


def _policies_with_stakeholder() -> list[ObsPolicy]:
    policy_ids = [
        row[0]
        for row in db.session.query(ObsPolicyStakeholderEntry.obs_policy_id).distinct().all()
    ]
    if not policy_ids:
        return []
    return (
        _active(ObsPolicy.query)
        .filter(ObsPolicy.id.in_(policy_ids))
        .order_by(ObsPolicy.title)
        .all()
    )


def stakeholder_admin_detail(policy_id: int) -> dict | None:
    policy = ObsPolicy.query.get(policy_id)
    if not policy:
        return None
    entries = (
        ObsPolicyStakeholderEntry.query.filter_by(obs_policy_id=policy_id)
        .order_by(ObsPolicyStakeholderEntry.ring_level, ObsPolicyStakeholderEntry.sort_order, ObsPolicyStakeholderEntry.id)
        .all()
    )
    domain_ids = [
        link.domain_id
        for link in ObsPolicyDomainLink.query.filter_by(policy_id=policy_id).order_by(ObsPolicyDomainLink.sort_order)
    ]
    if policy.domain_id and policy.domain_id not in domain_ids:
        domain_ids.insert(0, policy.domain_id)
    return {
        **serialize_stakeholder_list_row(policy),
        "domain_ids": domain_ids,
        "entries": [_serialize_entry(e) for e in entries],
    }


def list_available_policies_for_stakeholder(domain_id: int) -> list[dict]:
    used_ids = {
        row[0]
        for row in db.session.query(ObsPolicyStakeholderEntry.obs_policy_id).distinct().all()
    }
    policies = _policies_for_domain(domain_id, only_with_matrix=False)
    return [
        {
            "id": p.id,
            "slug": p.slug,
            "title": p.title,
            "already_used": p.id in used_ids,
        }
        for p in policies
    ]


def _normalize_entries(entries: list[dict]) -> list[dict]:
    out = []
    for idx, raw in enumerate(entries or []):
        actor_code = (raw.get("actorCode") or raw.get("actor_code") or "").strip()
        ring_level = raw.get("ringLevel", raw.get("ring_level"))
        try:
            ring_level = int(ring_level)
        except (TypeError, ValueError):
            continue
        if not actor_code or ring_level not in VALID_RING_LEVELS:
            continue
        description = raw.get("description")
        if description is not None:
            description = str(description).strip() or None
        out.append(
            {
                "ring_level": ring_level,
                "actor_code": actor_code,
                "description": description,
                "sort_order": raw.get("sortOrder", raw.get("sort_order", idx)),
            }
        )
    return out


def save_stakeholder_data(policy_id: int, entries: list[dict]) -> ObsPolicy:
    policy = ObsPolicy.query.get_or_404(policy_id)
    normalized = _normalize_entries(entries)
    if not normalized:
        raise ValueError("Au moins un acteur de la cartographie est requis")

    ObsPolicyStakeholderEntry.query.filter_by(obs_policy_id=policy_id).delete(synchronize_session=False)
    db.session.flush()
    for idx, row in enumerate(normalized):
        db.session.add(
            ObsPolicyStakeholderEntry(
                obs_policy_id=policy_id,
                ring_level=row["ring_level"],
                actor_code=row["actor_code"],
                description=row["description"],
                sort_order=row.get("sort_order", idx),
            )
        )
    policy.updated_at = _utcnow()
    db.session.flush()
    return policy


def create_stakeholder_entry(data: dict) -> ObsPolicy:
    obs_policy_id = data.get("obs_policy_id")
    if not obs_policy_id:
        raise ValueError("Politique publique requise")
    policy = ObsPolicy.query.get(int(obs_policy_id))
    if not policy:
        raise ValueError("Politique publique introuvable")
    if policy_has_stakeholder_data(policy):
        raise ValueError("Cette politique possède déjà une matrice parties prenantes")
    domain_id = data.get("domain_id")
    if domain_id and not _policy_belongs_to_domain(policy.id, int(domain_id)):
        raise ValueError("La politique n'appartient pas à ce domaine d'action")
    save_stakeholder_data(policy.id, data.get("entries") or [])
    return policy


def update_stakeholder_entry(policy_id: int, data: dict) -> ObsPolicy:
    if "entries" in data:
        save_stakeholder_data(policy_id, data.get("entries") or [])
    policy = ObsPolicy.query.get_or_404(policy_id)
    policy.updated_at = _utcnow()
    db.session.flush()
    return policy


def delete_stakeholder_entry(policy_id: int) -> None:
    ObsPolicyStakeholderEntry.query.filter_by(obs_policy_id=policy_id).delete(synchronize_session=False)
    db.session.flush()
