"""Assemblage public et CRUD admin — matrice d'interdépendances par fiche politique."""

from __future__ import annotations

import re
import unicodedata
from datetime import datetime, timezone

from app.extensions import db
from app.models.entities import InterdependanceSubmission, PolitiquePublique
from app.models.observatoire import (
    ObsDomain,
    ObsPolicy,
    ObsPolicyDomainLink,
    ObsPolicyInterdependenceEntry,
)
from app.services.obs_interdependence_constants import VALID_LINK_TYPES
from app.services.obs_cncpp_public_helpers import prefer_cncpp_nav_defaults
from app.services.obs_portal_content_service import portal_config_for_tool
from app.services.observatoire_service import _active

CNCPP_POLICY_PREFIX = "cncpp-"
INTITULE_AUTRE = "__autre__"


def _utcnow():
    return datetime.now(timezone.utc)


def _serialize_entry(row: ObsPolicyInterdependenceEntry) -> dict:
    return {
        "id": row.id,
        "label": row.label,
        "department": row.department,
        "linkType": row.link_type,
        "description": row.description,
        "sortOrder": row.sort_order,
    }


def _fold(s: str) -> str:
    return (
        unicodedata.normalize("NFD", str(s or ""))
        .encode("ascii", "ignore")
        .decode("ascii")
        .casefold()
        .strip()
    )


def normalize_interdependence_link_type(raw) -> str | None:
    """Mappe libellés CNCPP / CMS → slug portail (synergie|complementarite|neutralite|chevauchement)."""
    s = _fold(raw)
    if not s:
        return None
    if s in VALID_LINK_TYPES:
        return s
    if "chevauchement" in s:
        return "chevauchement"
    if "neutral" in s:
        return "neutralite"
    # « Synergie / Complémentarité » (legacy CNCPP) → synergie (premier type)
    if "synergie" in s and "complement" in s:
        return "synergie"
    if "complement" in s:
        return "complementarite"
    if "synergie" in s:
        return "synergie"
    return None


def _politique_display_title(pol: PolitiquePublique | None) -> str:
    if not pol:
        return "Politique publique"
    pm = pol.policy_meta if isinstance(pol.policy_meta, dict) else {}
    if pm.get("intituleSelection") == INTITULE_AUTRE:
        title = str(pm.get("intituleAutre") or pm.get("intitulePolitique") or "").strip()
    else:
        title = str(pm.get("intituleSelection") or pm.get("intitulePolitique") or "").strip()
    if not title:
        title = str(pol.referentiel_title or "").strip()
    return title or f"Politique #{pol.id}"


def _politique_domain(pol: PolitiquePublique | None) -> ObsDomain | None:
    if not pol:
        return None
    if pol.domain_id:
        return ObsDomain.query.get(pol.domain_id)
    pm = pol.policy_meta if isinstance(pol.policy_meta, dict) else {}
    raw = pm.get("domainId") or pm.get("domain_id")
    if raw is None:
        return None
    try:
        return ObsDomain.query.get(int(raw))
    except (TypeError, ValueError):
        return None


def cncpp_row_to_public_entry(raw: dict, *, entry_id, sort_order: int) -> dict | None:
    """Normalise une ligne CNCPP (CMS keys ou legacy) vers le format public."""
    if not isinstance(raw, dict):
        return None
    label = str(raw.get("label") or raw.get("nomPolitiqueExistante") or "").strip()
    department = str(raw.get("department") or raw.get("departementMinisteriel") or "").strip()
    link_type = normalize_interdependence_link_type(
        raw.get("linkType") or raw.get("link_type") or raw.get("natureLien")
    )
    if not label or not department or not link_type:
        return None
    description = raw.get("description")
    if description is None:
        description = raw.get("descriptionInterdependance") or raw.get("descriptionLien")
    if description is not None:
        description = str(description).strip() or None
    return {
        "id": entry_id,
        "label": label,
        "department": department,
        "linkType": link_type,
        "description": description,
        "sortOrder": sort_order,
    }


def _published_cncpp_submissions() -> list[InterdependanceSubmission]:
    return (
        InterdependanceSubmission.query.filter(
            InterdependanceSubmission.status == "published",
            InterdependanceSubmission.deleted_at.is_(None),
        )
        .order_by(InterdependanceSubmission.id.desc())
        .all()
    )


def _cncpp_entries_for_submission(sub: InterdependanceSubmission) -> list[dict]:
    payload = sub.payload if isinstance(sub.payload, dict) else {}
    rows = payload.get("entries") if isinstance(payload.get("entries"), list) else []
    out = []
    for idx, raw in enumerate(rows):
        entry = cncpp_row_to_public_entry(
            raw,
            entry_id=f"cncpp-{sub.id}-{idx}",
            sort_order=idx,
        )
        if entry:
            out.append(entry)
    return out


def _obs_policy_for_politique(politique_id: int | None) -> ObsPolicy | None:
    if not politique_id:
        return None
    return (
        _active(ObsPolicy.query)
        .filter(ObsPolicy.politique_publique_id == politique_id)
        .order_by(ObsPolicy.id.asc())
        .first()
    )


def cncpp_policy_key(submission_id: int) -> str:
    return f"{CNCPP_POLICY_PREFIX}{int(submission_id)}"


def parse_cncpp_policy_key(policy_key) -> int | None:
    s = str(policy_key or "").strip()
    if not s.startswith(CNCPP_POLICY_PREFIX):
        return None
    tail = s[len(CNCPP_POLICY_PREFIX) :]
    if not re.fullmatch(r"\d+", tail):
        return None
    return int(tail)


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
        for row in db.session.query(ObsPolicyInterdependenceEntry.obs_policy_id).distinct().all()
    }
    return [p for p in policies if p.id in ids_with]


def policy_has_interdependence_data(policy: ObsPolicy) -> bool:
    if not policy:
        return False
    return (
        ObsPolicyInterdependenceEntry.query.filter_by(obs_policy_id=policy.id).first() is not None
    )


def _domains_with_interdependence() -> list[ObsDomain]:
    policy_ids = {
        row[0]
        for row in db.session.query(ObsPolicyInterdependenceEntry.obs_policy_id).distinct().all()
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
    return {"id": p.id, "slug": p.slug, "title": p.title, "source": "cms"}


def _merge_policy_into_nav(
    domains_by_id: dict[int, dict],
    domain: ObsDomain,
    policy_opt: dict,
) -> None:
    bucket = domains_by_id.get(domain.id)
    if not bucket:
        bucket = {
            "id": domain.slug,
            "slug": domain.slug,
            "obsDomainId": domain.id,
            "label": domain.label,
            "policies": [],
            "_policy_keys": set(),
        }
        domains_by_id[domain.id] = bucket
    key = str(policy_opt["id"])
    if key in bucket["_policy_keys"]:
        return
    bucket["_policy_keys"].add(key)
    bucket["policies"].append(policy_opt)


def build_interdependence_navigation_payload() -> dict:
    domains_by_id: dict[int, dict] = {}

    # 1) Matrices CMS (ObsPolicy + entries)
    for d in _domains_with_interdependence():
        policies = _policies_for_domain(d.id, only_with_matrix=True)
        if not policies:
            continue
        for p in policies:
            _merge_policy_into_nav(domains_by_id, d, _serialize_policy_option(p))

    # 2) Soumissions CNCPP publiées → mêmes attributs publics
    cms_politique_ids = {
        p.politique_publique_id
        for p in _policies_with_interdependence()
        if p.politique_publique_id
    }
    for sub in _published_cncpp_submissions():
        entries = _cncpp_entries_for_submission(sub)
        if not entries:
            continue
        pol = None
        if sub.politique_publique_id:
            pol = PolitiquePublique.query.filter_by(
                id=sub.politique_publique_id, deleted_at=None
            ).first()
        domain = _politique_domain(pol)
        if not domain:
            continue
        linked_obs = _obs_policy_for_politique(sub.politique_publique_id)
        # Si une matrice CMS existe déjà pour la même politique, elle absorbe les lignes CNCPP
        # dans le payload matrice — pas de doublon dans le sélecteur.
        if linked_obs and policy_has_interdependence_data(linked_obs):
            if sub.politique_publique_id in cms_politique_ids:
                continue
            _merge_policy_into_nav(domains_by_id, domain, _serialize_policy_option(linked_obs))
            continue
        if linked_obs:
            _merge_policy_into_nav(domains_by_id, domain, _serialize_policy_option(linked_obs))
            continue
        _merge_policy_into_nav(
            domains_by_id,
            domain,
            {
                "id": cncpp_policy_key(sub.id),
                "slug": cncpp_policy_key(sub.id),
                "title": _politique_display_title(pol),
                "source": "cncpp",
            },
        )

    domains_out = []
    for bucket in sorted(domains_by_id.values(), key=lambda x: (x.get("label") or "").casefold()):
        policies = bucket["policies"]
        if not policies:
            continue
        domains_out.append(
            {
                "id": bucket["id"],
                "slug": bucket["slug"],
                "obsDomainId": bucket["obsDomainId"],
                "label": bucket["label"],
                "policies": policies,
            }
        )

    default_domain_id, default_policy_id = prefer_cncpp_nav_defaults(domains_out)

    return {
        "config": portal_config_for_tool("interdependances"),
        "domains": domains_out,
        "defaultDomainId": default_domain_id,
        "defaultPolicyId": default_policy_id,
    }


def _matrix_payload_from_obs(policy: ObsPolicy, extra_entries: list[dict] | None = None) -> dict:
    entries = (
        ObsPolicyInterdependenceEntry.query.filter_by(obs_policy_id=policy.id)
        .order_by(ObsPolicyInterdependenceEntry.sort_order, ObsPolicyInterdependenceEntry.id)
        .all()
    )
    public_entries = [_serialize_entry(e) for e in entries]
    if extra_entries:
        # Évite les doublons exacts label+department+linkType
        seen = {
            (e["label"].casefold(), e["department"].casefold(), e["linkType"])
            for e in public_entries
        }
        for e in extra_entries:
            key = (e["label"].casefold(), e["department"].casefold(), e["linkType"])
            if key in seen:
                continue
            seen.add(key)
            public_entries.append(e)
    return {
        "policyId": policy.id,
        "policySlug": policy.slug,
        "policyTitle": policy.title,
        "entries": public_entries,
        "source": "cms",
    }


def build_interdependence_matrix_payload(policy_key) -> dict | None:
    """policy_key : id ObsPolicy (int/str) ou clé `cncpp-<submission_id>`."""
    cncpp_id = parse_cncpp_policy_key(policy_key)
    if cncpp_id is not None:
        sub = InterdependanceSubmission.query.filter_by(
            id=cncpp_id, status="published", deleted_at=None
        ).first()
        if not sub:
            return None
        entries = _cncpp_entries_for_submission(sub)
        if not entries:
            return None
        pol = None
        if sub.politique_publique_id:
            pol = PolitiquePublique.query.filter_by(
                id=sub.politique_publique_id, deleted_at=None
            ).first()
        return {
            "policyId": cncpp_policy_key(sub.id),
            "policySlug": cncpp_policy_key(sub.id),
            "policyTitle": _politique_display_title(pol),
            "entries": entries,
            "source": "cncpp",
        }

    try:
        policy_id = int(policy_key)
    except (TypeError, ValueError):
        return None

    policy = _active(ObsPolicy.query).filter(ObsPolicy.id == policy_id).first()
    if not policy:
        return None

    extra = []
    if policy.politique_publique_id:
        for sub in _published_cncpp_submissions():
            if sub.politique_publique_id != policy.politique_publique_id:
                continue
            extra.extend(_cncpp_entries_for_submission(sub))

    # Si aucune entrée CMS et aucune CNCPP → 404
    cms_count = ObsPolicyInterdependenceEntry.query.filter_by(obs_policy_id=policy_id).count()
    if cms_count == 0 and not extra:
        return None

    return _matrix_payload_from_obs(policy, extra_entries=extra or None)


def serialize_interdependence_list_row(policy: ObsPolicy) -> dict:
    domain_labels = []
    for link in ObsPolicyDomainLink.query.filter_by(policy_id=policy.id).order_by(ObsPolicyDomainLink.sort_order):
        if link.domain:
            domain_labels.append(link.domain.label)
    if policy.domain and policy.domain.label not in domain_labels:
        domain_labels.insert(0, policy.domain.label)
    entry_count = ObsPolicyInterdependenceEntry.query.filter_by(obs_policy_id=policy.id).count()
    return {
        "obs_policy_id": policy.id,
        "slug": policy.slug,
        "title": policy.title,
        "domain_labels": domain_labels,
        "entry_count": entry_count,
        "has_data": entry_count > 0,
    }


def _policies_with_interdependence() -> list[ObsPolicy]:
    policy_ids = [
        row[0]
        for row in db.session.query(ObsPolicyInterdependenceEntry.obs_policy_id).distinct().all()
    ]
    if not policy_ids:
        return []
    return (
        _active(ObsPolicy.query)
        .filter(ObsPolicy.id.in_(policy_ids))
        .order_by(ObsPolicy.title)
        .all()
    )


def interdependence_admin_detail(policy_id: int) -> dict | None:
    policy = ObsPolicy.query.get(policy_id)
    if not policy:
        return None
    entries = (
        ObsPolicyInterdependenceEntry.query.filter_by(obs_policy_id=policy_id)
        .order_by(ObsPolicyInterdependenceEntry.sort_order, ObsPolicyInterdependenceEntry.id)
        .all()
    )
    domain_ids = [
        link.domain_id
        for link in ObsPolicyDomainLink.query.filter_by(policy_id=policy_id).order_by(ObsPolicyDomainLink.sort_order)
    ]
    if policy.domain_id and policy.domain_id not in domain_ids:
        domain_ids.insert(0, policy.domain_id)
    return {
        **serialize_interdependence_list_row(policy),
        "domain_ids": domain_ids,
        "entries": [_serialize_entry(e) for e in entries],
    }


def list_available_policies_for_interdependence(domain_id: int) -> list[dict]:
    used_ids = {
        row[0]
        for row in db.session.query(ObsPolicyInterdependenceEntry.obs_policy_id).distinct().all()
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
        label = (raw.get("label") or "").strip()
        department = (raw.get("department") or "").strip()
        link_type = (raw.get("linkType") or raw.get("link_type") or "").strip()
        if not label or not department or not link_type:
            continue
        if link_type not in VALID_LINK_TYPES:
            raise ValueError(f"Type de lien invalide : {link_type}")
        description = raw.get("description")
        if description is not None:
            description = str(description).strip() or None
        out.append(
            {
                "label": label,
                "department": department,
                "link_type": link_type,
                "description": description,
                "sort_order": raw.get("sortOrder", raw.get("sort_order", idx)),
            }
        )
    return out


def save_interdependence_entries(policy_id: int, entries: list[dict]) -> ObsPolicy:
    policy = ObsPolicy.query.get_or_404(policy_id)
    normalized = _normalize_entries(entries)
    if not normalized:
        raise ValueError("Au moins une ligne de matrice est requise")
    ObsPolicyInterdependenceEntry.query.filter_by(obs_policy_id=policy_id).delete(synchronize_session=False)
    db.session.flush()
    for idx, row in enumerate(normalized):
        db.session.add(
            ObsPolicyInterdependenceEntry(
                obs_policy_id=policy_id,
                label=row["label"],
                department=row["department"],
                link_type=row["link_type"],
                description=row["description"],
                sort_order=row.get("sort_order", idx),
            )
        )
    policy.updated_at = _utcnow()
    db.session.flush()
    return policy


def create_interdependence_entry(data: dict) -> ObsPolicy:
    obs_policy_id = data.get("obs_policy_id")
    if not obs_policy_id:
        raise ValueError("Politique publique requise")
    policy = ObsPolicy.query.get(int(obs_policy_id))
    if not policy:
        raise ValueError("Politique publique introuvable")
    if policy_has_interdependence_data(policy):
        raise ValueError("Cette politique possède déjà une matrice d'interdépendances")
    domain_id = data.get("domain_id")
    if domain_id and not _policy_belongs_to_domain(policy.id, int(domain_id)):
        raise ValueError("La politique n'appartient pas à ce domaine d'action")
    save_interdependence_entries(policy.id, data.get("entries") or [])
    return policy


def update_interdependence_entry(policy_id: int, data: dict) -> ObsPolicy:
    if "entries" in data:
        save_interdependence_entries(policy_id, data.get("entries") or [])
    policy = ObsPolicy.query.get_or_404(policy_id)
    policy.updated_at = _utcnow()
    db.session.flush()
    return policy


def delete_interdependence_entry(policy_id: int) -> None:
    ObsPolicyInterdependenceEntry.query.filter_by(obs_policy_id=policy_id).delete(synchronize_session=False)
    db.session.flush()
