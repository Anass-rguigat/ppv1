"""Rattachements N-N politique ↔ domaines / ministères."""

from app.extensions import db
from app.models.observatoire import (
    ObsDomain,
    ObsMinistry,
    ObsPolicy,
    ObsPolicyDomainLink,
    ObsPolicyMinistryLink,
)


def normalize_id_list(raw) -> list[int]:
    if raw is None:
        return []
    if not isinstance(raw, (list, tuple)):
        raw = [raw]
    out: list[int] = []
    for item in raw:
        try:
            n = int(item)
        except (TypeError, ValueError):
            continue
        if n > 0 and n not in out:
            out.append(n)
    return out


def policy_domain_ids(policy: ObsPolicy) -> list[int]:
    if policy.domain_links:
        return [link.domain_id for link in sorted(policy.domain_links, key=lambda x: x.sort_order)]
    return [policy.domain_id] if policy.domain_id else []


def policy_ministry_ids(policy: ObsPolicy) -> list[int]:
    if policy.ministry_links:
        return [link.ministry_id for link in sorted(policy.ministry_links, key=lambda x: x.sort_order)]
    return [policy.ministry_id] if policy.ministry_id else []


def affiliations_payload(policy: ObsPolicy) -> dict:
    domain_items = []
    domain_links = sorted(policy.domain_links or [], key=lambda x: x.sort_order)
    if domain_links:
        for link in domain_links:
            if link.domain:
                domain_items.append(
                    {"id": link.domain.id, "slug": link.domain.slug, "label": link.domain.label}
                )
    elif policy.domain:
        domain_items.append(
            {"id": policy.domain.id, "slug": policy.domain.slug, "label": policy.domain.label}
        )

    ministry_items = []
    ministry_links = sorted(policy.ministry_links or [], key=lambda x: x.sort_order)
    if ministry_links:
        for link in ministry_links:
            if link.ministry:
                ministry_items.append(
                    {
                        "id": link.ministry.id,
                        "slug": link.ministry.slug,
                        "label": link.ministry.label,
                        "abbr": link.ministry.abbr,
                    }
                )
    elif policy.ministry:
        ministry_items.append(
            {
                "id": policy.ministry.id,
                "slug": policy.ministry.slug,
                "label": policy.ministry.label,
                "abbr": policy.ministry.abbr,
            }
        )

    d_ids = [d["id"] for d in domain_items]
    m_ids = [m["id"] for m in ministry_items]
    return {
        "domain_ids": d_ids,
        "ministry_ids": m_ids,
        "domains": domain_items,
        "ministries": ministry_items,
        "domain_id": d_ids[0] if d_ids else None,
        "ministry_id": m_ids[0] if m_ids else None,
        "domain": domain_items[0] if domain_items else None,
        "ministry": ministry_items[0] if ministry_items else None,
    }


def validate_affiliation_ids(d_ids: list[int], m_ids: list[int]) -> None:
    if not d_ids and not m_ids:
        raise ValueError("Au moins un domaine ou un ministère est requis.")
    if d_ids:
        found = ObsDomain.query.filter(ObsDomain.id.in_(d_ids)).count()
        if found != len(d_ids):
            raise ValueError("Un ou plusieurs domaines sont introuvables.")
    if m_ids:
        found = ObsMinistry.query.filter(ObsMinistry.id.in_(m_ids)).count()
        if found != len(m_ids):
            raise ValueError("Un ou plusieurs ministères sont introuvables.")


def primary_affiliation_fields(d_ids: list[int], m_ids: list[int]) -> dict:
    return {
        "domain_id": d_ids[0] if d_ids else None,
        "ministry_id": m_ids[0] if m_ids else None,
        "display_profile": "ministere" if m_ids and not d_ids else "observatoire",
    }


def sync_policy_affiliations(
    policy: ObsPolicy,
    *,
    domain_ids=None,
    ministry_ids=None,
) -> None:
    """Met à jour les liens N-N et les colonnes legacy (premier domaine / ministère)."""
    d_ids = normalize_id_list(domain_ids) if domain_ids is not None else policy_domain_ids(policy)
    m_ids = normalize_id_list(ministry_ids) if ministry_ids is not None else policy_ministry_ids(policy)

    validate_affiliation_ids(d_ids, m_ids)

    ObsPolicyDomainLink.query.filter_by(policy_id=policy.id).delete(synchronize_session=False)
    ObsPolicyMinistryLink.query.filter_by(policy_id=policy.id).delete(synchronize_session=False)

    for i, did in enumerate(d_ids):
        db.session.add(ObsPolicyDomainLink(policy_id=policy.id, domain_id=did, sort_order=i))
    for i, mid in enumerate(m_ids):
        db.session.add(ObsPolicyMinistryLink(policy_id=policy.id, ministry_id=mid, sort_order=i))

    policy.domain_id = d_ids[0] if d_ids else None
    policy.ministry_id = m_ids[0] if m_ids else None
    policy.display_profile = "ministere" if m_ids and not d_ids else "observatoire"
