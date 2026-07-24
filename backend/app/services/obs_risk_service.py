"""Assemblage public et CRUD admin — matrice des risques par fiche politique."""

from __future__ import annotations

import json
from datetime import datetime, timezone

from app.extensions import db
from app.models.entities import RisqueSubmission
from app.models.observatoire import (
    ObsDomain,
    ObsPolicy,
    ObsPolicyDomainLink,
    ObsPolicyRiskEntry,
)
from app.services.obs_cncpp_public_helpers import (
    cncpp_policy_key,
    finalize_nav_domains,
    load_politique,
    merge_policy_into_nav,
    obs_policy_for_politique,
    parse_cncpp_policy_key,
    politique_display_title,
    politique_domain,
    prefer_cncpp_nav_defaults,
    risk_level_to_int,
    serialize_cms_policy_option,
    serialize_cncpp_policy_option,
)
from app.services.obs_portal_content_service import portal_config_for_tool
from app.services.obs_risk_constants import (
    RISK_TEMPLATE_DESCRIPTIONS,
    RISK_TITLE_TEMPLATES,
    VALID_IMPACT_LEVELS,
    VALID_PROBABILITY_LEVELS,
)
from app.services.observatoire_service import _active


def _utcnow():
    return datetime.now(timezone.utc)


def _plain_text_to_paragraphs(text: str) -> list[str]:
    text = text.strip()
    if not text:
        return []
    if "\n\n" in text:
        return [p.strip() for p in text.split("\n\n") if p.strip()]
    return [p.strip() for p in text.split("\n") if p.strip()]


def _parse_description_paragraphs(raw, template_key: str | None = None) -> list[str]:
    if raw is not None:
        text = str(raw).strip()
        if text:
            if text.startswith("["):
                try:
                    parsed = json.loads(text)
                    if isinstance(parsed, list):
                        return [str(p).strip() for p in parsed if str(p).strip()]
                except json.JSONDecodeError:
                    pass
            return _plain_text_to_paragraphs(text)
    if template_key:
        return list(RISK_TEMPLATE_DESCRIPTIONS.get(template_key, []))
    return []


def _description_for_storage(template_key: str | None, raw_description) -> str | None:
    paragraphs = _parse_description_paragraphs(raw_description, None)
    if not paragraphs and template_key:
        paragraphs = list(RISK_TEMPLATE_DESCRIPTIONS.get(template_key, []))
    if not paragraphs:
        return None
    return json.dumps(paragraphs, ensure_ascii=False)


def _serialize_entry(row: ObsPolicyRiskEntry) -> dict:
    template_key = row.template_key or None
    risk_id = template_key or str(row.id)
    paragraphs = _parse_description_paragraphs(row.description, template_key)
    return {
        "id": risk_id,
        "entryId": row.id,
        "title": row.title,
        "impact": row.impact,
        "probability": row.probability,
        "descriptionParagraphs": paragraphs,
        "description": "\n\n".join(paragraphs) if paragraphs else None,
        "templateKey": template_key,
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
    ids_with = {row[0] for row in db.session.query(ObsPolicyRiskEntry.obs_policy_id).distinct().all()}
    return [p for p in policies if p.id in ids_with]


def policy_has_risk_data(policy: ObsPolicy) -> bool:
    if not policy:
        return False
    return ObsPolicyRiskEntry.query.filter_by(obs_policy_id=policy.id).first() is not None


def _domains_with_risk() -> list[ObsDomain]:
    policy_ids = {row[0] for row in db.session.query(ObsPolicyRiskEntry.obs_policy_id).distinct().all()}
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


def _match_risk_template_key(title: str) -> str | None:
    folded = "".join(ch for ch in title.casefold() if ch.isalnum())
    if not folded:
        return None
    for key, label in RISK_TITLE_TEMPLATES.items():
        lab = "".join(ch for ch in str(label).casefold() if ch.isalnum())
        if folded == lab or folded in lab or lab in folded:
            return str(key)
    return None


def cncpp_risk_to_public_entry(raw: dict, *, entry_id, sort_order: int) -> dict | None:
    if not isinstance(raw, dict):
        return None
    title = str(raw.get("title") or raw.get("categorie") or "").strip()
    impact = raw.get("impact")
    if not isinstance(impact, int):
        impact = risk_level_to_int(raw.get("impact") if raw.get("impact") is not None else raw.get("coteImpact"))
    probability = raw.get("probability")
    if not isinstance(probability, int):
        probability = risk_level_to_int(
            raw.get("probability") if raw.get("probability") is not None else raw.get("probabilite")
        )
    if not title or impact not in VALID_IMPACT_LEVELS or probability not in VALID_PROBABILITY_LEVELS:
        return None
    description = raw.get("description")
    if description is None:
        description = raw.get("descriptionPolitique")
    paragraphs = _parse_description_paragraphs(description, None)
    template_key = raw.get("templateKey") or raw.get("template_key") or _match_risk_template_key(title)
    return {
        "id": str(template_key or entry_id),
        "entryId": entry_id,
        "title": title,
        "impact": impact,
        "probability": probability,
        "descriptionParagraphs": paragraphs,
        "description": "\n\n".join(paragraphs) if paragraphs else None,
        "templateKey": str(template_key) if template_key else None,
        "sortOrder": sort_order,
    }


def _published_cncpp_risk_submissions() -> list[RisqueSubmission]:
    return (
        RisqueSubmission.query.filter(
            RisqueSubmission.status == "published",
            RisqueSubmission.deleted_at.is_(None),
        )
        .order_by(RisqueSubmission.id.desc())
        .all()
    )


def _cncpp_risks_for_submission(sub: RisqueSubmission) -> list[dict]:
    payload = sub.payload if isinstance(sub.payload, dict) else {}
    rows = payload.get("risques") if isinstance(payload.get("risques"), list) else []
    out = []
    for idx, raw in enumerate(rows):
        entry = cncpp_risk_to_public_entry(
            raw,
            entry_id=f"cncpp-rsk-{sub.id}-{idx}",
            sort_order=idx,
        )
        if entry:
            out.append(entry)
    return out


def build_risk_navigation_payload() -> dict:
    domains_by_id: dict[int, dict] = {}

    for d in _domains_with_risk():
        policies = _policies_for_domain(d.id, only_with_matrix=True)
        for p in policies:
            merge_policy_into_nav(domains_by_id, d, _serialize_policy_option(p))

    cms_politique_ids = {
        p.politique_publique_id
        for p in _policies_with_risk()
        if p.politique_publique_id
    }

    for sub in _published_cncpp_risk_submissions():
        risks = _cncpp_risks_for_submission(sub)
        if not risks:
            continue
        pol = load_politique(sub.politique_publique_id)
        domain = politique_domain(pol)
        if not domain:
            continue
        linked_obs = obs_policy_for_politique(sub.politique_publique_id)
        if linked_obs and policy_has_risk_data(linked_obs):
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
        "config": portal_config_for_tool("risques"),
        "domains": domains_out,
        "defaultDomainId": default_domain_id,
        "defaultPolicyId": default_policy_id,
    }


def build_risk_matrix_payload(policy_key) -> dict | None:
    cncpp_id = parse_cncpp_policy_key(policy_key)
    if cncpp_id is not None:
        sub = RisqueSubmission.query.filter_by(
            id=cncpp_id, status="published", deleted_at=None
        ).first()
        if not sub:
            return None
        risks = _cncpp_risks_for_submission(sub)
        if not risks:
            return None
        pol = load_politique(sub.politique_publique_id)
        return {
            "policyId": cncpp_policy_key(sub.id),
            "policySlug": cncpp_policy_key(sub.id),
            "policyTitle": politique_display_title(pol),
            "risks": risks,
            "entries": risks,
            "source": "cncpp",
        }

    try:
        policy_id = int(policy_key)
    except (TypeError, ValueError):
        return None

    policy = _active(ObsPolicy.query).filter(ObsPolicy.id == policy_id).first()
    if not policy:
        return None

    cms_rows = (
        ObsPolicyRiskEntry.query.filter_by(obs_policy_id=policy_id)
        .order_by(ObsPolicyRiskEntry.sort_order, ObsPolicyRiskEntry.id)
        .all()
    )
    risks = [_serialize_entry(e) for e in cms_rows]

    if policy.politique_publique_id:
        seen = {(r["title"].casefold(), r["impact"], r["probability"]) for r in risks}
        for sub in _published_cncpp_risk_submissions():
            if sub.politique_publique_id != policy.politique_publique_id:
                continue
            for r in _cncpp_risks_for_submission(sub):
                key = (r["title"].casefold(), r["impact"], r["probability"])
                if key in seen:
                    continue
                seen.add(key)
                risks.append(r)

    if not risks:
        return None

    return {
        "policyId": policy.id,
        "policySlug": policy.slug,
        "policyTitle": policy.title,
        "risks": risks,
        "entries": risks,
        "source": "cms",
    }


def serialize_risk_list_row(policy: ObsPolicy) -> dict:
    domain_labels = []
    for link in ObsPolicyDomainLink.query.filter_by(policy_id=policy.id).order_by(ObsPolicyDomainLink.sort_order):
        if link.domain:
            domain_labels.append(link.domain.label)
    if policy.domain and policy.domain.label not in domain_labels:
        domain_labels.insert(0, policy.domain.label)
    entry_count = ObsPolicyRiskEntry.query.filter_by(obs_policy_id=policy.id).count()
    return {
        "obs_policy_id": policy.id,
        "slug": policy.slug,
        "title": policy.title,
        "domain_labels": domain_labels,
        "entry_count": entry_count,
        "has_data": entry_count > 0,
    }


def _policies_with_risk() -> list[ObsPolicy]:
    policy_ids = [row[0] for row in db.session.query(ObsPolicyRiskEntry.obs_policy_id).distinct().all()]
    if not policy_ids:
        return []
    return (
        _active(ObsPolicy.query)
        .filter(ObsPolicy.id.in_(policy_ids))
        .order_by(ObsPolicy.title)
        .all()
    )


def risk_admin_detail(policy_id: int) -> dict | None:
    policy = ObsPolicy.query.get(policy_id)
    if not policy:
        return None
    entries = (
        ObsPolicyRiskEntry.query.filter_by(obs_policy_id=policy_id)
        .order_by(ObsPolicyRiskEntry.sort_order, ObsPolicyRiskEntry.id)
        .all()
    )
    domain_ids = [
        link.domain_id
        for link in ObsPolicyDomainLink.query.filter_by(policy_id=policy_id).order_by(ObsPolicyDomainLink.sort_order)
    ]
    if policy.domain_id and policy.domain_id not in domain_ids:
        domain_ids.insert(0, policy.domain_id)
    return {
        **serialize_risk_list_row(policy),
        "domain_ids": domain_ids,
        "entries": [_serialize_entry(e) for e in entries],
    }


def list_available_policies_for_risk(domain_id: int) -> list[dict]:
    used_ids = {row[0] for row in db.session.query(ObsPolicyRiskEntry.obs_policy_id).distinct().all()}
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
        template_key = raw.get("templateKey", raw.get("template_key"))
        if template_key is not None:
            template_key = str(template_key).strip() or None
        title = (raw.get("title") or "").strip()
        if not title and template_key:
            title = RISK_TITLE_TEMPLATES.get(template_key, "")
        try:
            impact = int(raw.get("impact"))
            probability = int(raw.get("probability"))
        except (TypeError, ValueError):
            continue
        if not title or not template_key:
            continue
        if impact not in VALID_IMPACT_LEVELS or probability not in VALID_PROBABILITY_LEVELS:
            continue
        description = _description_for_storage(template_key, raw.get("description"))
        out.append(
            {
                "title": title,
                "impact": impact,
                "probability": probability,
                "description": description,
                "template_key": template_key,
                "sort_order": raw.get("sortOrder", raw.get("sort_order", idx)),
            }
        )
    return out


def save_risk_data(policy_id: int, entries: list[dict]) -> ObsPolicy:
    policy = ObsPolicy.query.get_or_404(policy_id)
    normalized = _normalize_entries(entries)
    if not normalized:
        raise ValueError("Au moins un risque est requis")

    ObsPolicyRiskEntry.query.filter_by(obs_policy_id=policy_id).delete(synchronize_session=False)
    db.session.flush()
    for idx, row in enumerate(normalized):
        db.session.add(
            ObsPolicyRiskEntry(
                obs_policy_id=policy_id,
                title=row["title"],
                impact=row["impact"],
                probability=row["probability"],
                description=row["description"],
                template_key=row["template_key"],
                sort_order=row.get("sort_order", idx),
            )
        )
    policy.updated_at = _utcnow()
    db.session.flush()
    return policy


def create_risk_entry(data: dict) -> ObsPolicy:
    obs_policy_id = data.get("obs_policy_id")
    if not obs_policy_id:
        raise ValueError("Politique publique requise")
    policy = ObsPolicy.query.get(int(obs_policy_id))
    if not policy:
        raise ValueError("Politique publique introuvable")
    if policy_has_risk_data(policy):
        raise ValueError("Cette politique possède déjà une matrice des risques")
    domain_id = data.get("domain_id")
    if domain_id and not _policy_belongs_to_domain(policy.id, int(domain_id)):
        raise ValueError("La politique n'appartient pas à ce domaine d'action")
    save_risk_data(policy.id, data.get("entries") or [])
    return policy


def update_risk_entry(policy_id: int, data: dict) -> ObsPolicy:
    if "entries" in data:
        save_risk_data(policy_id, data.get("entries") or [])
    policy = ObsPolicy.query.get_or_404(policy_id)
    policy.updated_at = _utcnow()
    db.session.flush()
    return policy


def delete_risk_entry(policy_id: int) -> None:
    ObsPolicyRiskEntry.query.filter_by(obs_policy_id=policy_id).delete(synchronize_session=False)
    db.session.flush()
