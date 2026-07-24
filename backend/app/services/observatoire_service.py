"""Assemblage portail public observatoire — affichage partiel (pas de données fictives)."""

import re
from html import escape, unescape

from sqlalchemy.orm import joinedload, selectinload

from app.extensions import db
from app.models.observatoire import (
    ObsDomain,
    ObsMinistry,
    ObsPolicy,
    ObsPolicyChart,
    ObsPolicyDocument,
    ObsPolicyDomainLink,
    ObsPolicyIndicator,
    ObsPolicyKpi,
    ObsPolicyKpiYearValue,
    ObsPolicyMinistryLink,
    ObsPolicyRegionChart,
    ObsPolicyRegionLink,
    ObsPolicyRegionSnapshot,
    ObsPolicyRichText,
    ObsReferenceYear,
    ObsRegion,
)
from app.services.obs_policy_affiliations import affiliations_payload
from app.services.observatoire_flexible import (
    admin_indicators_from_snapshot,
    admin_kpis_from_snapshot,
    indicator_to_dto,
    kpi_admin_dict,
    kpi_record_has_content_for_year,
    kpi_to_dto,
    legacy_kpi_strip_to_list,
    save_national_indicators,
    save_national_kpis,
    save_regional_indicators,
    save_regional_kpis,
    save_region_links,
    save_strategies,
)


def _strip(s):
    if s is None:
        return ""
    return str(s).strip()


def _has_text(s):
    t = _strip(s)
    return bool(t)


_PLACEHOLDER_TEXT = frozenset(
    {"—", "-", "–", "n/a", "na", "...", "contenu indicatif.", "à compléter", "non renseigné"}
)


def _meaningful_text(s):
    t = _strip(s)
    if not t:
        return False
    return t.lower() not in _PLACEHOLDER_TEXT


def _strategy_tile_has_content(tile) -> bool:
    return any(
        _meaningful_text(getattr(tile, attr, None))
        for attr in ("label", "value_display", "subtitle")
    )


_ALLOWED_TAGS = {"p", "br", "strong", "em", "ul", "ol", "li", "h3", "h4", "span"}


def sanitize_rich_html(raw):
    if not raw:
        return ""
    text = str(raw)
    text = re.sub(r"<script[^>]*>.*?</script>", "", text, flags=re.I | re.S)
    text = re.sub(r"on\w+\s*=\s*[\"'][^\"']*[\"']", "", text, flags=re.I)
    return text


def html_to_plain_text(raw) -> str:
    """Convertit d'éventuel HTML stocké en texte simple (affichage portail + admin)."""
    if not raw:
        return ""
    text = str(raw)
    text = re.sub(r"<br\s*/?>", "\n", text, flags=re.I)
    text = re.sub(r"</p>\s*", "\n\n", text, flags=re.I)
    text = re.sub(r"<p[^>]*>", "", text, flags=re.I)
    text = re.sub(r"<[^>]+>", "", text)
    text = unescape(text)
    text = re.sub(r"[ \t]+\n", "\n", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


def store_plain_text(raw):
    """Enregistrement admin : texte simple uniquement (pas de HTML)."""
    if not _has_text(raw):
        return None
    plain = html_to_plain_text(raw) if "<" in str(raw) else _strip(raw)
    return plain or None


def slugify(label):
    s = _strip(label).lower()
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-") or "item"


# Alignement slugs catalogue ↔ clés carte (MoroccoMap)
_SLUG_TO_MAP_KEY = {
    "casablanca-settat": "casablanca",
    "rabat-sale-kenitra": "rabat",
    "tanger-tetouan-al-hoceima": "tanger",
    "fes-meknes": "fes",
    "oriental": "oriental",
    "marrakech-safi": "marrakech",
    "souss-massa": "souss",
    "beni-mellal-khenifra": "beni-mellal",
    "draa-tafilalet": "draa",
    "guelmim-oued-noun": "guelmim",
    "laayoune-sakia-el-hamra": "laayoune",
    "dakhla-oued-ed-dahab": "dakhla",
}


def _region_map_key(reg: ObsRegion) -> str:
    if reg and _strip(reg.map_key):
        return reg.map_key
    if reg and reg.slug:
        return _SLUG_TO_MAP_KEY.get(reg.slug, "")
    return ""


def _active(query, model=None):
    """Portail public : uniquement les indicateurs publiés."""
    from app.models.observatoire import OBS_INDICATOR_STATUS_PUBLISHED, ObsPolicy

    target = model or ObsPolicy
    if target is ObsPolicy or getattr(target, "__tablename__", None) == "obs_policies":
        return query.filter(ObsPolicy.workflow_status == OBS_INDICATOR_STATUS_PUBLISHED)
    return query


def _policy_query_full():
    """Évite le produit cartésien (double joinedload sur region_snapshots)."""
    return ObsPolicy.query.options(
        joinedload(ObsPolicy.domain),
        joinedload(ObsPolicy.ministry),
        selectinload(ObsPolicy.domain_links).joinedload(ObsPolicyDomainLink.domain),
        selectinload(ObsPolicy.ministry_links).joinedload(ObsPolicyMinistryLink.ministry),
        joinedload(ObsPolicy.indicator_profile),
        selectinload(ObsPolicy.kpis)
        .selectinload(ObsPolicyKpi.year_values)
        .joinedload(ObsPolicyKpiYearValue.reference_year),
        selectinload(ObsPolicy.rich_texts),
        selectinload(ObsPolicy.analysis_tiles),
        selectinload(ObsPolicy.documents),
        selectinload(ObsPolicy.charts).selectinload(ObsPolicyChart.points),
        selectinload(ObsPolicy.indicators).selectinload(ObsPolicyIndicator.points),
        selectinload(ObsPolicy.regional_values),
        selectinload(ObsPolicy.region_links).joinedload(ObsPolicyRegionLink.region),
        selectinload(ObsPolicy.region_snapshots).joinedload(ObsPolicyRegionSnapshot.region),
        selectinload(ObsPolicy.region_snapshots)
        .selectinload(ObsPolicyRegionSnapshot.charts)
        .selectinload(ObsPolicyRegionChart.points),
    )


def _serialize_policy_nav(p: ObsPolicy):
    return {"id": p.slug, "slug": p.slug, "title": p.title}


def build_navigation():
    domains = (
        ObsDomain.query.order_by(ObsDomain.label).all()
    )
    ministries = ObsMinistry.query.order_by(ObsMinistry.label).all()
    out_domains = []
    for d in domains:
        policies = (
            _active(
                ObsPolicy.query.join(ObsPolicyDomainLink)
                .filter(ObsPolicyDomainLink.domain_id == d.id),
                ObsPolicy,
            )
            .order_by(ObsPolicyDomainLink.sort_order, ObsPolicy.title)
            .all()
        )
        if not policies:
            continue
        out_domains.append(
            {
                "key": d.slug,
                "label": d.label,
                "icon": d.icon_key,
                "policies": [_serialize_policy_nav(p) for p in policies],
            }
        )
    out_ministries = []
    for m in ministries:
        policies = (
            _active(
                ObsPolicy.query.join(ObsPolicyMinistryLink)
                .filter(ObsPolicyMinistryLink.ministry_id == m.id),
                ObsPolicy,
            )
            .order_by(ObsPolicyMinistryLink.sort_order, ObsPolicy.title)
            .all()
        )
        if not policies:
            continue
        out_ministries.append(
            {
                "key": m.slug,
                "abbr": m.abbr,
                "label": m.label,
                "icon": m.icon_key,
                "dashboardScope": "ministry",
                "policies": [_serialize_policy_nav(p) for p in policies],
            }
        )
    return {"domains": out_domains, "ministries": out_ministries}


PORTAL_ANALYSIS_TOOLS_COUNT = 4


def build_portal_stats():
    """Compteurs affichés sur la page d'accueil du portail public."""
    from app.models.observatoire import OBS_INDICATOR_STATUS_PUBLISHED

    policies_count = _active(ObsPolicy.query).count()
    ministries_count = ObsMinistry.query.count()
    domains_count = ObsDomain.query.count()
    documents_count = (
        db.session.query(ObsPolicyDocument)
        .join(ObsPolicy, ObsPolicyDocument.policy_id == ObsPolicy.id)
        .filter(ObsPolicy.workflow_status == OBS_INDICATOR_STATUS_PUBLISHED)
        .count()
    )
    return {
        "policiesCount": policies_count,
        "ministriesCount": ministries_count,
        "domainsCount": domains_count,
        "analysisToolsCount": PORTAL_ANALYSIS_TOOLS_COUNT,
        "documentsCount": documents_count,
    }


def build_portal_domains():
    """Domaines affichés sur la page d'accueil (avec 1re politique pour le lien direct)."""
    domains = (
        ObsDomain.query.order_by(ObsDomain.label).all()
    )
    out = []
    for d in domains:
        policies = (
            _active(
                ObsPolicy.query.join(ObsPolicyDomainLink)
                .filter(ObsPolicyDomainLink.domain_id == d.id),
                ObsPolicy,
            )
            .order_by(ObsPolicyDomainLink.sort_order, ObsPolicy.title)
            .all()
        )
        if not policies:
            continue
        first = policies[0]
        out.append(
            {
                "slug": d.slug,
                "label": d.label,
                "description": (d.intro_short or "").strip(),
                "icon": d.icon_key,
                "firstPolicySlug": first.slug,
            }
        )
    return {"domains": out, "count": len(out)}


PORTAL_POLICIES_PREVIEW_LIMIT = 9


def _policy_portal_href(aff: dict, slug: str) -> str:
    domains = aff.get("domains") or []
    ministries = aff.get("ministries") or []
    if domains:
        return f"/politiques/domaines/{domains[0]['slug']}/{slug}"
    if ministries:
        return f"/politiques/ministeres/{ministries[0]['slug']}/{slug}"
    return f"/politiques/domaines/{slug}"


def _preview_policy_description(policy: ObsPolicy) -> str:
    prof = policy.indicator_profile
    if prof and _has_text(prof.description):
        return prof.description.strip()
    if _has_text(policy.policy_context_plain):
        return policy.policy_context_plain.strip()
    ctx = _rich_section(policy, "context")
    return ctx.strip() if ctx else ""


def _preview_policy_kpis(policy: ObsPolicy) -> list[dict]:
    prof = policy.indicator_profile
    yr_row = None
    if prof and prof.default_reference_year_id:
        yr_row = ObsReferenceYear.query.get(prof.default_reference_year_id)
    if not yr_row:
        yr_row = ObsReferenceYear.query.filter_by(is_default=True).first()
    if not yr_row:
        yr_row = ObsReferenceYear.query.order_by(ObsReferenceYear.year.desc()).first()
    yr_num = yr_row.year if yr_row else None
    yr_id = yr_row.id if yr_row else None

    out = []
    for k in sorted(policy.kpis or [], key=lambda x: x.sort_order):
        scope = getattr(k, "scope", None) or "national"
        if scope != "national" or k.region_id is not None:
            continue
        dto = kpi_to_dto(k, year=yr_num, reference_year_id=yr_id)
        if not dto:
            continue
        year_label = ""
        if dto.get("year"):
            year_label = str(dto["year"])
        elif _has_text(dto.get("sub")):
            year_label = str(dto["sub"])
        elif yr_num:
            year_label = str(yr_num)
        out.append(
            {
                "label": dto["label"],
                "value": dto["value"],
                "year": year_label,
            }
        )
    return out


def build_portal_policies_preview():
    """Jusqu'à 9 politiques les plus récentes pour la roue de la page d'accueil."""
    policies = (
        _active(_policy_query_full())
        .order_by(ObsPolicy.created_at.desc(), ObsPolicy.id.desc())
        .limit(PORTAL_POLICIES_PREVIEW_LIMIT * 2)
        .all()
    )
    out = []
    for p in policies:
        if len(out) >= PORTAL_POLICIES_PREVIEW_LIMIT:
            break
        aff = affiliations_payload(p)
        if not (aff.get("domains") or aff.get("ministries")):
            continue
        domains = aff.get("domains") or []
        ministries = aff.get("ministries") or []
        prof = p.indicator_profile
        tag = None
        if prof and _has_text(prof.domain_label_override):
            tag = prof.domain_label_override.strip()
        elif domains:
            tag = domains[0]["label"]
        elif ministries:
            tag = ministries[0].get("abbr") or ministries[0]["label"]
        ministry_label = " · ".join(m["label"] for m in ministries) if ministries else ""
        out.append(
            {
                "slug": p.slug,
                "title": p.title,
                "tag": tag or "Politique",
                "description": _preview_policy_description(p),
                "ministryLabel": ministry_label,
                "strategicHorizon": (p.strategic_horizon or "").strip(),
                "href": _policy_portal_href(aff, p.slug),
                "indicators": _preview_policy_kpis(p),
            }
        )
    return {"policies": out, "count": len(out)}


def _reference_year_row(r: ObsReferenceYear, *, usage: dict | None = None):
    out = {
        "id": r.id,
        "year": r.year,
        "is_default": r.is_default,
    }
    if usage is not None:
        out["usage"] = usage
    return out


def _policy_rows_by_ids(policy_ids: set[int]) -> list[dict]:
    from app.models.observatoire import ObsPolicy

    if not policy_ids:
        return []
    rows = ObsPolicy.query.filter(ObsPolicy.id.in_(policy_ids)).order_by(ObsPolicy.title).all()
    return [{"id": p.id, "title": p.title, "slug": p.slug} for p in rows]


def policies_using_reference_year(year_id: int) -> list[dict]:
    from app.models.observatoire import (
        ObsPolicyIndicator,
        ObsPolicyIndicatorProfile,
        ObsPolicyKpi,
        ObsPolicyKpiYearValue,
        ObsPolicyRegionalValue,
        ObsPolicyRegionSnapshot,
    )

    policy_ids: set[int] = set()
    for (pid,) in (
        db.session.query(ObsPolicyKpi.policy_id)
        .join(ObsPolicyKpiYearValue, ObsPolicyKpiYearValue.kpi_id == ObsPolicyKpi.id)
        .filter(ObsPolicyKpiYearValue.reference_year_id == year_id)
        .distinct()
    ):
        policy_ids.add(pid)
    for (pid,) in (
        db.session.query(ObsPolicyIndicator.policy_id)
        .filter_by(reference_year_id=year_id)
        .distinct()
    ):
        policy_ids.add(pid)
    for (pid,) in (
        db.session.query(ObsPolicyRegionalValue.policy_id)
        .filter_by(reference_year_id=year_id)
        .distinct()
    ):
        policy_ids.add(pid)
    for (pid,) in (
        db.session.query(ObsPolicyRegionSnapshot.policy_id)
        .filter_by(reference_year_id=year_id)
        .distinct()
    ):
        policy_ids.add(pid)
    for (pid,) in (
        db.session.query(ObsPolicyIndicatorProfile.policy_id).filter_by(
            default_reference_year_id=year_id
        )
    ):
        policy_ids.add(pid)
    return _policy_rows_by_ids(policy_ids)


def reference_year_usage(year_id: int) -> dict:
    from app.models.observatoire import (
        ObsPolicyIndicator,
        ObsPolicyIndicatorProfile,
        ObsPolicyKpiYearValue,
        ObsPolicyRegionalValue,
        ObsPolicyRegionSnapshot,
    )

    policy_list = policies_using_reference_year(year_id)
    return {
        "kpi_year_values": ObsPolicyKpiYearValue.query.filter_by(reference_year_id=year_id).count(),
        "indicators": ObsPolicyIndicator.query.filter_by(reference_year_id=year_id).count(),
        "regional_values": ObsPolicyRegionalValue.query.filter_by(reference_year_id=year_id).count(),
        "region_snapshots": ObsPolicyRegionSnapshot.query.filter_by(reference_year_id=year_id).count(),
        "default_profiles": ObsPolicyIndicatorProfile.query.filter_by(
            default_reference_year_id=year_id
        ).count(),
        "policies": len(policy_list),
        "policy_list": policy_list,
    }


def reference_year_usage_total(year_id: int) -> int:
    u = reference_year_usage(year_id)
    return u.get("policies") or 0


def list_reference_years():
    _ensure_single_default_year()
    rows = ObsReferenceYear.query.order_by(ObsReferenceYear.year.desc()).all()
    return [_reference_year_row(r) for r in rows]


def _clear_default_years(*, except_id: int | None = None):
    q = ObsReferenceYear.query.filter_by(is_default=True)
    if except_id is not None:
        q = q.filter(ObsReferenceYear.id != except_id)
    for row in q.all():
        row.is_default = False


def _ensure_single_default_year(*, preferred_id: int | None = None):
    """Garantit qu'une seule année est marquée par défaut."""
    if preferred_id is not None:
        preferred = ObsReferenceYear.query.get(preferred_id)
        if preferred:
            _clear_default_years(except_id=preferred_id)
            preferred.is_default = True
            return

    defaults = ObsReferenceYear.query.filter_by(is_default=True).all()
    if len(defaults) == 1:
        return
    if not defaults:
        fallback = ObsReferenceYear.query.order_by(ObsReferenceYear.year.desc()).first()
        if fallback:
            fallback.is_default = True
        return
    keep = max(defaults, key=lambda r: r.year)
    _clear_default_years(except_id=keep.id)
    keep.is_default = True


def create_reference_year(*, year: int, is_default: bool = False):
    if year < 1900 or year > 2200:
        raise ValueError("Année invalide (1900–2200)")
    existing = ObsReferenceYear.query.filter_by(year=year).first()
    if existing:
        raise ValueError(f"L'année {year} existe déjà.")
    row = ObsReferenceYear(year=year, is_default=False)
    db.session.add(row)
    db.session.flush()
    wants_default = bool(is_default)
    has_other_default = (
        ObsReferenceYear.query.filter_by(is_default=True)
        .filter(ObsReferenceYear.id != row.id)
        .first()
        is not None
    )
    if wants_default or not has_other_default:
        _clear_default_years(except_id=row.id)
        row.is_default = True
    _ensure_single_default_year(preferred_id=row.id if row.is_default else None)
    return _reference_year_row(row, usage=reference_year_usage(row.id))


def update_reference_year(year_id: int, data: dict):
    row = ObsReferenceYear.query.get(year_id)
    if not row:
        return None
    if data.get("archive") or data.get("restore"):
        raise ValueError(
            "L'archivage n'est plus disponible pour les années. "
            "Supprimez l'année si aucune fiche politique publique ne l'utilise."
        )
    if "year" in data and data["year"] is not None:
        new_year = int(data["year"])
        if new_year < 1900 or new_year > 2200:
            raise ValueError("Année invalide (1900–2200)")
        clash = ObsReferenceYear.query.filter(
            ObsReferenceYear.year == new_year, ObsReferenceYear.id != year_id
        ).first()
        if clash:
            raise ValueError(f"L'année {new_year} est déjà utilisée.")
        row.year = new_year
    if "is_default" in data:
        want_default = bool(data["is_default"])
        if want_default:
            _clear_default_years(except_id=row.id)
            row.is_default = True
        elif row.is_default:
            if ObsReferenceYear.query.count() <= 1:
                raise ValueError(
                    "Impossible de retirer l'année par défaut : au moins une année doit "
                    "rester définie par défaut."
                )
            raise ValueError(
                "Pour changer l'année par défaut, ouvrez une autre année et activez "
                "« Année par défaut sur le portail public »."
            )
    _ensure_single_default_year(preferred_id=row.id if row.is_default else None)
    return _reference_year_row(row, usage=reference_year_usage(row.id))


def delete_reference_year(year_id: int) -> bool:
    row = ObsReferenceYear.query.get(year_id)
    if not row:
        return False
    if reference_year_usage_total(year_id) > 0:
        raise ValueError(
            "Suppression impossible : des fiches politique publiques utilisent encore cette année. "
            "Supprimez d'abord ces fiches avant de supprimer l'année."
        )
    was_default = row.is_default
    db.session.delete(row)
    db.session.flush()
    if was_default:
        fallback = (
            ObsReferenceYear.query.filter(ObsReferenceYear.id != year_id)
            .order_by(ObsReferenceYear.year.desc())
            .first()
        )
        if fallback:
            fallback.is_default = True
    _ensure_single_default_year()
    return True


def policies_linked_to_domain(domain_id: int) -> list[dict]:
    from app.models.observatoire import ObsPolicy, ObsPolicyDomainLink

    policy_ids: set[int] = set()
    for (pid,) in (
        db.session.query(ObsPolicyDomainLink.policy_id).filter_by(domain_id=domain_id).distinct()
    ):
        policy_ids.add(pid)
    for (pid,) in db.session.query(ObsPolicy.id).filter_by(domain_id=domain_id):
        policy_ids.add(pid)
    return _policy_rows_by_ids(policy_ids)


def _domain_policy_ids(domain_id: int) -> set[int]:
    return {p["id"] for p in policies_linked_to_domain(domain_id)}


def _policies_with_entries(domain_id: int, entry_model) -> list[dict]:
    return _policies_with_entries_for_ids(_domain_policy_ids(domain_id), entry_model)


def _policies_with_entries_for_ids(policy_ids: set[int], entry_model) -> list[dict]:
    if not policy_ids:
        return []
    feature_policy_ids = {
        row[0]
        for row in db.session.query(entry_model.obs_policy_id)
        .filter(entry_model.obs_policy_id.in_(policy_ids))
        .distinct()
    }
    return _policy_rows_by_ids(feature_policy_ids)


def _ministry_policy_ids(ministry_id: int) -> set[int]:
    return {p["id"] for p in policies_linked_to_ministry(ministry_id)}


def _ministry_cartography_policies(ministry_id: int) -> list[dict]:
    from app.models.observatoire import ObsCartographyNode, ObsPolicy, ObsPolicyDomainLink

    policy_ids = _ministry_policy_ids(ministry_id)
    if not policy_ids:
        return []
    domain_ids: set[int] = set()
    for pid in policy_ids:
        for (did,) in db.session.query(ObsPolicyDomainLink.domain_id).filter_by(policy_id=pid):
            domain_ids.add(did)
        policy = ObsPolicy.query.get(pid)
        if policy and policy.domain_id:
            domain_ids.add(policy.domain_id)
    if not domain_ids:
        return []
    domains_with_cartography = {
        row[0]
        for row in db.session.query(ObsCartographyNode.obs_domain_id)
        .filter(ObsCartographyNode.obs_domain_id.in_(domain_ids))
        .filter(ObsCartographyNode.parent_id.is_(None))
        .distinct()
    }
    if not domains_with_cartography:
        return []
    cartography_policy_ids: set[int] = set()
    for did in domains_with_cartography:
        for p in policies_linked_to_domain(did):
            if p["id"] in policy_ids:
                cartography_policy_ids.add(p["id"])
    return _policy_rows_by_ids(cartography_policy_ids)


def domain_usage(domain_id: int) -> dict:
    from app.models.observatoire import (
        ObsCartographyNode,
        ObsPolicyInterdependenceEntry,
        ObsPolicyRiskEntry,
        ObsPolicyStakeholderEntry,
    )

    policy_list = policies_linked_to_domain(domain_id)
    interdependence_list = _policies_with_entries(domain_id, ObsPolicyInterdependenceEntry)
    stakeholder_list = _policies_with_entries(domain_id, ObsPolicyStakeholderEntry)
    risk_list = _policies_with_entries(domain_id, ObsPolicyRiskEntry)
    cartography_nodes = ObsCartographyNode.query.filter_by(obs_domain_id=domain_id).count()
    return {
        "policies": len(policy_list),
        "policy_list": policy_list,
        "cartography_nodes": cartography_nodes,
        "interdependence": len(interdependence_list),
        "interdependence_policies": interdependence_list,
        "stakeholder": len(stakeholder_list),
        "stakeholder_policies": stakeholder_list,
        "risk": len(risk_list),
        "risk_policies": risk_list,
    }


def domain_usage_total(usage: dict) -> int:
    if not usage:
        return 0
    return (
        (usage.get("policies") or 0)
        + (usage.get("cartography_nodes") or 0)
        + (usage.get("interdependence") or 0)
        + (usage.get("stakeholder") or 0)
        + (usage.get("risk") or 0)
    )


def _domain_delete_blocked_message(usage: dict) -> str:
    parts = []
    if usage.get("policies"):
        parts.append(f"{usage['policies']} fiche(s) politique publique")
    if usage.get("cartography_nodes"):
        parts.append("des données de cartographie")
    if usage.get("interdependence"):
        parts.append(f"{usage['interdependence']} fiche(s) avec interdépendances")
    if usage.get("stakeholder"):
        parts.append(f"{usage['stakeholder']} fiche(s) avec parties prenantes")
    if usage.get("risk"):
        parts.append(f"{usage['risk']} fiche(s) avec risques")
    detail = ", ".join(parts)
    return (
        f"Suppression impossible : {detail} utilisent ce domaine. "
        "Supprimez ces données avant de supprimer le domaine."
    )


def delete_domain(domain_id: int) -> bool:
    from app.models.observatoire import ObsDomain

    row = ObsDomain.query.get(domain_id)
    if not row:
        return False
    usage = domain_usage(domain_id)
    if domain_usage_total(usage) > 0:
        raise ValueError(_domain_delete_blocked_message(usage))
    db.session.delete(row)
    return True


def policies_linked_to_ministry(ministry_id: int) -> list[dict]:
    from app.models.observatoire import ObsPolicy, ObsPolicyMinistryLink

    policy_ids: set[int] = set()
    for (pid,) in (
        db.session.query(ObsPolicyMinistryLink.policy_id)
        .filter_by(ministry_id=ministry_id)
        .distinct()
    ):
        policy_ids.add(pid)
    for (pid,) in db.session.query(ObsPolicy.id).filter_by(ministry_id=ministry_id):
        policy_ids.add(pid)
    return _policy_rows_by_ids(policy_ids)


def ministry_usage(ministry_id: int) -> dict:
    from app.models.observatoire import (
        ObsPolicyInterdependenceEntry,
        ObsPolicyRiskEntry,
        ObsPolicyStakeholderEntry,
    )

    policy_list = policies_linked_to_ministry(ministry_id)
    policy_ids = _ministry_policy_ids(ministry_id)
    interdependence_list = _policies_with_entries_for_ids(policy_ids, ObsPolicyInterdependenceEntry)
    stakeholder_list = _policies_with_entries_for_ids(policy_ids, ObsPolicyStakeholderEntry)
    risk_list = _policies_with_entries_for_ids(policy_ids, ObsPolicyRiskEntry)
    cartography_list = _ministry_cartography_policies(ministry_id)
    return {
        "policies": len(policy_list),
        "policy_list": policy_list,
        "cartography": len(cartography_list),
        "cartography_policies": cartography_list,
        "interdependence": len(interdependence_list),
        "interdependence_policies": interdependence_list,
        "stakeholder": len(stakeholder_list),
        "stakeholder_policies": stakeholder_list,
        "risk": len(risk_list),
        "risk_policies": risk_list,
    }


def ministry_usage_total(usage: dict) -> int:
    if not usage:
        return 0
    return (
        (usage.get("policies") or 0)
        + (usage.get("cartography") or 0)
        + (usage.get("interdependence") or 0)
        + (usage.get("stakeholder") or 0)
        + (usage.get("risk") or 0)
    )


def _ministry_delete_blocked_message(usage: dict) -> str:
    parts = []
    if usage.get("policies"):
        parts.append(f"{usage['policies']} fiche(s) politique publique")
    if usage.get("cartography"):
        parts.append(f"{usage['cartography']} fiche(s) avec cartographie")
    if usage.get("interdependence"):
        parts.append(f"{usage['interdependence']} fiche(s) avec interdépendances")
    if usage.get("stakeholder"):
        parts.append(f"{usage['stakeholder']} fiche(s) avec parties prenantes")
    if usage.get("risk"):
        parts.append(f"{usage['risk']} fiche(s) avec risques")
    detail = ", ".join(parts)
    return (
        f"Suppression impossible : {detail} utilisent ce ministère. "
        "Supprimez ces données avant de supprimer le ministère."
    )


def delete_ministry(ministry_id: int) -> bool:
    from app.models.observatoire import ObsMinistry

    row = ObsMinistry.query.get(ministry_id)
    if not row:
        return False
    usage = ministry_usage(ministry_id)
    if ministry_usage_total(usage) > 0:
        raise ValueError(_ministry_delete_blocked_message(usage))
    db.session.delete(row)
    return True


def _policy_affiliated_domain_ids(policy_id: int) -> set[int]:
    from app.models.observatoire import ObsPolicy, ObsPolicyDomainLink

    policy = ObsPolicy.query.get(policy_id)
    if not policy:
        return set()
    domain_ids: set[int] = set()
    if policy.domain_id:
        domain_ids.add(policy.domain_id)
    for (domain_id,) in db.session.query(ObsPolicyDomainLink.domain_id).filter_by(
        policy_id=policy_id
    ):
        domain_ids.add(domain_id)
    return domain_ids


def _policy_has_cartography(policy_id: int) -> bool:
    from app.models.observatoire import ObsCartographyNode

    domain_ids = _policy_affiliated_domain_ids(policy_id)
    if not domain_ids:
        return False
    return (
        db.session.query(ObsCartographyNode.id)
        .filter(
            ObsCartographyNode.obs_domain_id.in_(domain_ids),
            ObsCartographyNode.parent_id.is_(None),
        )
        .first()
        is not None
    )


def policy_usage(policy_id: int) -> dict:
    from app.models.observatoire import (
        ObsPolicyInterdependenceEntry,
        ObsPolicyRiskEntry,
        ObsPolicyStakeholderEntry,
    )

    interdependence = ObsPolicyInterdependenceEntry.query.filter_by(
        obs_policy_id=policy_id
    ).count()
    stakeholder = ObsPolicyStakeholderEntry.query.filter_by(obs_policy_id=policy_id).count()
    risk = ObsPolicyRiskEntry.query.filter_by(obs_policy_id=policy_id).count()
    cartography = 1 if _policy_has_cartography(policy_id) else 0
    return {
        "cartography": cartography,
        "interdependence": interdependence,
        "stakeholder": stakeholder,
        "risk": risk,
    }


def policy_usage_total(usage: dict) -> int:
    if not usage:
        return 0
    return (
        (usage.get("cartography") or 0)
        + (usage.get("interdependence") or 0)
        + (usage.get("stakeholder") or 0)
        + (usage.get("risk") or 0)
    )


def _policy_delete_blocked_message(usage: dict) -> str:
    parts = []
    if usage.get("cartography"):
        parts.append("des données de cartographie via le domaine d'action associé")
    if usage.get("interdependence"):
        count = usage["interdependence"]
        parts.append(
            f"{count} entrée(s) d'interdépendances"
            if count > 1
            else "1 entrée d'interdépendances"
        )
    if usage.get("stakeholder"):
        count = usage["stakeholder"]
        parts.append(
            f"{count} entrée(s) de parties prenantes"
            if count > 1
            else "1 entrée de parties prenantes"
        )
    if usage.get("risk"):
        count = usage["risk"]
        parts.append(f"{count} entrée(s) de risques" if count > 1 else "1 entrée de risques")
    detail = ", ".join(parts)
    return (
        f"Suppression impossible : {detail} utilisent cette fiche. "
        "Supprimez ces données avant de supprimer la fiche politique."
    )


def delete_policy(policy_id: int) -> bool:
    from app.models.observatoire import ObsPolicy, ObsPolicyDocument
    from app.services.obs_document_storage import delete_stored_file

    row = ObsPolicy.query.get(policy_id)
    if not row:
        return False
    usage = policy_usage(policy_id)
    if policy_usage_total(usage) > 0:
        raise ValueError(_policy_delete_blocked_message(usage))
    for doc in ObsPolicyDocument.query.filter_by(policy_id=policy_id).all():
        if (doc.source_type or "").lower() == "pdf" and doc.file_path:
            delete_stored_file(doc.file_path)
    db.session.delete(row)
    return True


def list_regions():
    rows = ObsRegion.query.order_by(ObsRegion.sort_order, ObsRegion.label).all()
    return [
        {
            "id": r.id,
            "slug": r.slug,
            "mapKey": r.map_key,
            "label": r.label,
            "chef_lieu": r.chef_lieu,
            "population_label": r.population_label,
            "rank_national": r.rank_national,
            "ids_score": r.ids_score,
            "kpis": {
                "pib": r.kpi_pib,
                "chomage": r.kpi_chomage,
                "scol": r.kpi_scol,
                "amo": r.kpi_amo,
            },
        }
        for r in rows
    ]


def _resolve_reference_year(year: int | None):
    if year:
        return ObsReferenceYear.query.filter_by(year=year).first()
    default = ObsReferenceYear.query.filter_by(is_default=True).first()
    if default:
        return default
    return ObsReferenceYear.query.order_by(ObsReferenceYear.year.desc()).first()


def _kpi_cell(snap, reg, snap_val, snap_sub, reg_val, reg_sub, default_label, default_sub):
    val = _strip(snap_val) if snap else ""
    if not val and reg:
        val = _strip(reg_val)
    sub = _strip(snap_sub) if snap else ""
    if not sub:
        sub = _strip(reg_sub) if reg else ""
    if not sub:
        sub = default_sub
    if not val:
        return None
    return {"value": val, "label": default_label, "subtitle": sub}


def _region_kpis_dto(reg: ObsRegion, snap: ObsPolicyRegionSnapshot | None = None):
    return {
        "pib": _kpi_cell(
            snap,
            reg,
            snap.kpi_pib if snap else None,
            snap.kpi_pib_sub if snap else None,
            reg.kpi_pib,
            None,
            "PIB régional",
            "du PIB national",
        ),
        "chomage": _kpi_cell(
            snap,
            reg,
            snap.kpi_chomage if snap else None,
            snap.kpi_chomage_sub if snap else None,
            reg.kpi_chomage,
            None,
            "Chômage",
            "des jeunes 15–24",
        ),
        "scol": _kpi_cell(
            snap,
            reg,
            snap.kpi_scol if snap else None,
            snap.kpi_scol_sub if snap else None,
            reg.kpi_scol,
            None,
            "Scolarisation sup.",
            "enseignement supérieur",
        ),
        "amo": _kpi_cell(
            snap,
            reg,
            snap.kpi_amo if snap else None,
            snap.kpi_amo_sub if snap else None,
            reg.kpi_amo,
            None,
            "Couverture AMO",
            "assurance maladie",
        ),
    }


def _snapshot_has_content(snap: ObsPolicyRegionSnapshot) -> bool:
    if _has_text(snap.value_display) or _has_text(snap.context_html):
        return True
    if _has_text(snap.indicator_label) or _has_text(snap.indicator_description):
        return True
    if any(
        _has_text(getattr(snap, k, None))
        for k in ("kpi_pib", "kpi_chomage", "kpi_scol", "kpi_amo")
    ):
        return True
    for ch in snap.charts or []:
        if any(p.label and p.value_numeric is not None for p in (ch.points or [])):
            return True
    return False


def _chart_meta_dto(ch: dict | None, defaults: dict, *, chart_role: str | None = None) -> dict:
    ch = ch or {}
    x_axis = _strip(ch.get("x_axis_label")) or defaults.get("xAxisLabel") or ""
    y_axis = _strip(ch.get("y_axis_label")) or defaults.get("yAxisLabel") or ""
    if chart_role in ("compare", "breakdown"):
        x_axis = ""
    if chart_role == "breakdown":
        y_axis = ""
    return {
        "title": ch.get("title") or defaults.get("title") or "Graphique",
        "subtitle": ch.get("subtitle") or defaults.get("subtitle") or "",
        "legendLabel": _strip(ch.get("legend_label")) or defaults.get("legendLabel") or "",
        "xAxisLabel": x_axis,
        "yAxisLabel": y_axis,
    }


def _region_charts_to_indicateur_charts(charts_by_role, metric_label: str = ""):
    m = _strip(metric_label) or "Indicateur régional"
    chart1 = chart1_meta = chart2 = chart2_meta = chart3 = chart3_meta = None
    line = charts_by_role.get("line")
    if line and line.get("data"):
        chart1 = {"labels": line.get("labels") or [], "data": line["data"]}
        chart1_meta = _chart_meta_dto(
            line,
            {
                "title": f"Évolution — {m}",
                "subtitle": "Série annuelle (2019–2024)",
                "legendLabel": m,
                "xAxisLabel": "Année",
                "yAxisLabel": "Valeur de l'indicateur",
            },
            chart_role="line",
        )
    compare = charts_by_role.get("compare")
    if compare and len(compare.get("data") or []) >= 1:
        labels = compare.get("labels") or ["Région", "Moyenne des régions"]
        vals = compare["data"]
        chart2 = {"labels": labels[: len(vals)], "data": vals}
        chart2_meta = _chart_meta_dto(
            compare,
            {
                "title": f"{m} — région vs moyenne",
                "subtitle": "Comparaison à la moyenne des régions activées (même année)",
                "legendLabel": m,
                "xAxisLabel": "",
                "yAxisLabel": "Valeur de l'indicateur",
            },
            chart_role="compare",
        )
    breakdown = charts_by_role.get("breakdown")
    if breakdown and breakdown.get("labels"):
        chart3 = {"labels": breakdown["labels"], "data": breakdown["data"]}
        chart3_meta = _chart_meta_dto(
            breakdown,
            {
                "title": f"Répartition — {m}",
                "subtitle": "Structure de la demande par secteur",
                "legendLabel": "Secteurs (% de la demande en eau)",
                "xAxisLabel": "",
                "yAxisLabel": "",
            },
            chart_role="breakdown",
        )
    return chart1, chart1_meta, chart2, chart2_meta, chart3, chart3_meta


def _parse_display_numeric(value_display: str | None) -> float | None:
    if not _has_text(value_display):
        return None
    m = re.search(r"[\d]+(?:[.,]\d+)?", str(value_display).replace("\u00a0", " "))
    if not m:
        return None
    try:
        return float(m.group(0).replace(",", "."))
    except ValueError:
        return None


def _snapshot_metric_value(snap: ObsPolicyRegionSnapshot) -> float | None:
    """Valeur de l'indicateur régional pour comparaison (courbe dernière année ou 1er point compare)."""
    charts = _snapshot_charts_map(snap)
    compare = charts.get("compare")
    if compare and compare.get("data"):
        return float(compare["data"][0])
    line = charts.get("line")
    if line and line.get("data"):
        return float(line["data"][-1])
    return _parse_display_numeric(snap.value_display)


def _snapshot_charts_map(snap: ObsPolicyRegionSnapshot):
    out = {}
    for ch in snap.charts or []:
        pts = [p for p in (ch.points or []) if p.label and p.value_numeric is not None]
        if not pts:
            continue
        out[ch.chart_role] = {
            "labels": [p.label for p in pts],
            "data": [float(p.value_numeric) for p in pts],
            "title": _strip(ch.title) or None,
            "subtitle": _strip(ch.subtitle) or None,
            "legend_label": _strip(ch.legend_label) or None,
            "x_axis_label": _strip(ch.x_axis_label) or None,
            "y_axis_label": _strip(ch.y_axis_label) or None,
        }
    return out


def _snapshot_to_indicateur_dto(
    snap: ObsPolicyRegionSnapshot,
    policy: ObsPolicy,
    domain_label: str,
    domain_icon: str,
    *,
    compare_region_label: str | None = None,
    compare_region_value: float | None = None,
    compare_avg_value: float | None = None,
):
    charts = _snapshot_charts_map(snap)
    prof = policy.indicator_profile
    label = _strip(snap.indicator_label) or (prof.label if prof else None) or policy.title
    chart1, chart1_meta, chart2, chart2_meta, chart3, chart3_meta = _region_charts_to_indicateur_charts(
        charts, label
    )
    if compare_region_value is not None and compare_avg_value is not None:
        full_region = _strip(compare_region_label) or "Région sélectionnée"
        chart2 = {
            "labels": [full_region, "Moyenne des régions"],
            "data": [round(compare_region_value, 2), round(compare_avg_value, 2)],
        }
        cmp_src = charts.get("compare") or {}
        chart2_meta = _chart_meta_dto(
            cmp_src,
            {
                "title": f"{label} — région vs moyenne",
                "subtitle": "Région affichée comparée à la moyenne des régions activées pour cette politique",
                "legendLabel": label,
                "xAxisLabel": "",
                "yAxisLabel": "m³/an par habitant (indicateur PNE)",
            },
            chart_role="compare",
        )
    icon = _strip(snap.indicator_icon) or (prof.icon_key if prof else None) or domain_icon or "insights"
    domain_tag = _strip(snap.domain_label) or domain_label or ""
    desc = _strip(snap.indicator_description) or (prof.description if prof else None) or ""
    yr = snap.reference_year.year if snap.reference_year else None
    ind = {
        "label": label,
        "icon": icon,
        "domain": domain_tag,
        "val": snap.value_display or "—",
        "delta": snap.delta_label or "",
        "desc": desc,
        "ctx": sanitize_rich_html(snap.context_html) if _has_text(snap.context_html) else "",
        "referenceYear": yr,
    }
    if chart1:
        ind["chart1"] = chart1
        if chart1_meta:
            ind["chart1Meta"] = chart1_meta
    if chart2:
        ind["chart2"] = chart2
        if chart2_meta:
            ind["chart2Meta"] = chart2_meta
    if chart3:
        ind["chart3"] = chart3
        if chart3_meta:
            ind["chart3Meta"] = chart3_meta
    return ind


def _snapshot_charts_to_public_indicators(snap: ObsPolicyRegionSnapshot, label: str = ""):
    """Indicateurs graphiques publics pour une seule région (snapshot legacy)."""
    from app.services.observatoire_flexible import _SNAPSHOT_ROLE_CHART

    charts = _snapshot_charts_map(snap)
    out = []
    for role, chart_type in _SNAPSHOT_ROLE_CHART.items():
        ch = charts.get(role)
        if not ch or not ch.get("labels"):
            continue
        out.append(
            {
                "chartType": chart_type,
                "title": ch.get("title") or label or "Indicateur régional",
                "description": ch.get("subtitle"),
                "xAxisLabel": ch.get("x_axis_label"),
                "yAxisLabel": ch.get("y_axis_label"),
                "color": "#006C52",
                "labels": ch["labels"],
                "data": ch["data"],
            }
        )
    return out


def _kpis_list_has_content(kpis_list) -> bool:
    return bool(kpis_list) and len(kpis_list) > 0


def _legacy_kpis_has_content(kpi_strip) -> bool:
    return len(legacy_kpi_strip_to_list(kpi_strip)) > 0


def _region_has_kpis_public(
    *,
    kpis_list,
    regional_kpi_records=None,
    reference_year_id=None,
    year=None,
    legacy_kpi_strip=None,
) -> bool:
    """KPI régional publié pour l'année (flexible ou legacy snapshot si pas de lignes flex)."""
    records = regional_kpi_records or []
    if any(
        kpi_record_has_content_for_year(k, reference_year_id=reference_year_id, year=year)
        for k in records
    ):
        return True
    if _kpis_list_has_content(kpis_list):
        return True
    if not records and legacy_kpi_strip and _legacy_kpis_has_content(legacy_kpi_strip):
        return True
    return False


def _region_is_selectable(
    *,
    indicators,
    kpis_list,
    regional_kpi_records=None,
    reference_year_id=None,
    year=None,
    legacy_kpi_strip=None,
) -> bool:
    """Sélectionnable carte / select : au moins un graphique OU un KPI (pas les deux requis)."""
    if indicators:
        return True
    return _region_has_kpis_public(
        kpis_list=kpis_list,
        regional_kpi_records=regional_kpi_records,
        reference_year_id=reference_year_id,
        year=year,
        legacy_kpi_strip=legacy_kpi_strip,
    )


def _assemble_regional_workspace_flexible(policy: ObsPolicy, year: int | None):
    """Carte + KPIs + indicateurs régionaux (modèle flexible, isolés par region_id)."""
    links = sorted(policy.region_links or [], key=lambda x: (x.sort_order, x.id))
    if not links:
        return None
    yr_row = _resolve_reference_year(year)
    if not yr_row:
        return None
    linked_keys = []
    selectable_keys = []
    regions_dto = {}
    reg_inds = [
        i
        for i in (policy.indicators or [])
        if i.scope == "regional" and i.reference_year_id == yr_row.id
    ]
    reg_kpis = [k for k in (policy.kpis or []) if getattr(k, "scope", None) == "regional" and k.region_id]
    policy_uses_flexible_regional = len(reg_kpis) > 0 or len(reg_inds) > 0
    snap_by_region = {}
    for s in policy.region_snapshots or []:
        if s.reference_year_id == yr_row.id:
            snap_by_region[s.region_id] = s
    for link in links:
        reg = link.region
        mk = _region_map_key(reg)
        if not reg or not mk:
            continue
        linked_keys.append(mk)
        snap = snap_by_region.get(reg.id)
        region_flex_inds = [i for i in reg_inds if i.region_id == reg.id]
        inds = [indicator_to_dto(i) for i in region_flex_inds if indicator_to_dto(i)]
        if (
            not inds
            and snap
            and _snapshot_has_content(snap)
            and not region_flex_inds
            and not policy_uses_flexible_regional
        ):
            inds = _snapshot_charts_to_public_indicators(
                snap, _strip(snap.indicator_label) or reg.label
            )
        yr_num = yr_row.year if yr_row else None
        yr_id = yr_row.id if yr_row else None
        kpi_records = [k for k in reg_kpis if k.region_id == reg.id]
        kpis = [
            dto
            for k in kpi_records
            for dto in [kpi_to_dto(k, year=yr_num, reference_year_id=yr_id)]
            if dto
        ]
        legacy_strip = _region_kpis_dto(reg, snap) if snap else {}
        if not kpis and snap and not kpi_records and not policy_uses_flexible_regional:
            kpis = legacy_kpi_strip_to_list(legacy_strip)
        has_inds = len(inds) > 0
        legacy_kpis_for_select = (
            legacy_strip if snap and not kpi_records and not policy_uses_flexible_regional else None
        )
        has_kpis = _region_has_kpis_public(
            kpis_list=kpis,
            regional_kpi_records=kpi_records,
            reference_year_id=yr_id,
            year=yr_num,
            legacy_kpi_strip=legacy_kpis_for_select,
        )
        has_content = has_inds or has_kpis
        entry = {
            "name": reg.label,
            "slug": reg.slug,
            "regionId": reg.id,
            "kpis": kpis,
            "indicators": inds,
            "indicateur": None,
            "hasIndicator": has_inds,
            "hasKpis": has_kpis,
            "hasContent": has_content,
        }
        if has_inds:
            first = inds[0]
            entry["indicateur"] = {
                "label": first.get("title") or reg.label,
                "chart1": {"labels": first["labels"], "data": first["data"]},
                "chart1Meta": {
                    "title": first.get("title"),
                    "subtitle": first.get("description"),
                    "xAxisLabel": first.get("xAxisLabel"),
                    "yAxisLabel": first.get("yAxisLabel"),
                },
                "nationalIndicators": inds,
            }
        if has_content:
            selectable_keys.append(mk)
        regions_dto[mk] = entry
    return {
        "linkedRegionKeys": linked_keys,
        "enabledRegionKeys": selectable_keys,
        "selectableRegionKeys": selectable_keys,
        "regions": regions_dto,
        "referenceYear": yr_row.year,
    }


def assemble_regional_workspace(policy: ObsPolicy, year: int | None, domain_icon: str | None, domain_label: str | None):
    flex = _assemble_regional_workspace_flexible(policy, year)
    if flex and flex.get("linkedRegionKeys"):
        return flex
    links = sorted(policy.region_links or [], key=lambda x: (x.sort_order, x.id))
    if not links:
        return None
    yr_row = _resolve_reference_year(year)
    linked_keys = []
    selectable_keys = []
    regions_dto = {}

    pending = []
    metric_values = []
    for link in links:
        reg = link.region
        mk = _region_map_key(reg)
        if not reg or not mk:
            continue
        linked_keys.append(mk)
        snap = None
        if yr_row:
            for s in policy.region_snapshots or []:
                if s.region_id == reg.id and s.reference_year_id == yr_row.id:
                    snap = s
                    break
        pending.append((mk, reg, snap))
        if snap and _snapshot_has_content(snap):
            mv = _snapshot_metric_value(snap)
            if mv is not None:
                metric_values.append(mv)

    regions_avg = (
        round(sum(metric_values) / len(metric_values), 2) if metric_values else None
    )

    yr_num = yr_row.year if yr_row else None
    yr_id = yr_row.id if yr_row else None
    reg_kpis_all = [
        k for k in (policy.kpis or []) if getattr(k, "scope", None) == "regional" and k.region_id
    ]
    reg_inds_all = [
        i
        for i in (policy.indicators or [])
        if i.scope == "regional" and yr_id and i.reference_year_id == yr_id
    ]
    policy_uses_flexible_regional = len(reg_kpis_all) > 0 or len(reg_inds_all) > 0
    for mk, reg, snap in pending:
        legacy_strip = _region_kpis_dto(reg, snap)
        flex_kpis = [
            dto
            for k in reg_kpis_all
            if k.region_id == reg.id
            for dto in [kpi_to_dto(k, year=yr_num, reference_year_id=yr_id)]
            if dto
        ]
        kpi_records = [k for k in reg_kpis_all if k.region_id == reg.id]
        if flex_kpis:
            kpis_pub = flex_kpis
        elif not kpi_records and not policy_uses_flexible_regional:
            kpis_pub = legacy_kpi_strip_to_list(legacy_strip)
        else:
            kpis_pub = []
        region_flex_inds = [i for i in reg_inds_all if i.region_id == reg.id]
        inds = [indicator_to_dto(i) for i in region_flex_inds if indicator_to_dto(i)]
        if (
            not inds
            and snap
            and _snapshot_has_content(snap)
            and not region_flex_inds
            and not policy_uses_flexible_regional
        ):
            inds = _snapshot_charts_to_public_indicators(
                snap, _strip(snap.indicator_label) or reg.label
            )
        has_inds = len(inds) > 0
        legacy_kpis_for_select = (
            legacy_strip if snap and not kpi_records and not policy_uses_flexible_regional else None
        )
        has_kpis = _region_has_kpis_public(
            kpis_list=kpis_pub,
            regional_kpi_records=kpi_records,
            reference_year_id=yr_id,
            year=yr_num,
            legacy_kpi_strip=legacy_kpis_for_select,
        )
        has_content = has_inds or has_kpis
        entry = {
            "name": reg.label,
            "slug": reg.slug,
            "regionId": reg.id,
            "kpis": kpis_pub,
            "indicators": inds,
            "indicateur": None,
            "hasIndicator": has_inds,
            "hasKpis": has_kpis,
            "hasContent": has_content,
        }
        if has_inds and inds:
            first = inds[0]
            entry["indicateur"] = {
                "label": first.get("title") or reg.label,
                "chart1": {"labels": first["labels"], "data": first["data"]},
                "chart1Meta": {
                    "title": first.get("title"),
                    "subtitle": first.get("description"),
                    "xAxisLabel": first.get("xAxisLabel"),
                    "yAxisLabel": first.get("yAxisLabel"),
                },
                "nationalIndicators": inds,
            }
        elif snap and _snapshot_has_content(snap) and not region_flex_inds and not policy_uses_flexible_regional:
            reg_val = _snapshot_metric_value(snap)
            entry["indicateur"] = _snapshot_to_indicateur_dto(
                snap,
                policy,
                domain_label or "",
                domain_icon or "",
                compare_region_label=reg.label,
                compare_region_value=reg_val,
                compare_avg_value=regions_avg if reg_val is not None else None,
            )
        if has_content:
            selectable_keys.append(mk)
        regions_dto[mk] = entry
    if not linked_keys:
        return None
    return {
        "linkedRegionKeys": linked_keys,
        "enabledRegionKeys": selectable_keys,
        "selectableRegionKeys": selectable_keys,
        "regions": regions_dto,
        "regionsAverage": regions_avg,
        "referenceYear": yr_row.year if yr_row else year,
    }


def _national_indicators_admin_list(policy: ObsPolicy):
    out = []
    for ind in sorted(policy.indicators or [], key=lambda x: x.sort_order):
        if ind.scope != "national":
            continue
        out.append(
            {
                "id": ind.id,
                "chart_type": ind.chart_type,
                "title": ind.title,
                "description": ind.description,
                "x_unit": ind.x_unit,
                "y_unit": ind.y_unit,
                "color_hex": ind.color_hex,
                "sort_order": ind.sort_order,
                "points": [
                    {
                        "label": pt.label,
                        "value_numeric": float(pt.value_numeric),
                        "sort_order": pt.sort_order,
                    }
                    for pt in sorted(ind.points or [], key=lambda x: x.sort_order)
                ],
            }
        )
    if out:
        return out
    charts = {}
    for c in policy.charts or []:
        charts[c.chart_role] = c
    legacy = []
    for role in ("temporal", "regional"):
        c = charts.get(role)
        if not c:
            continue
        legacy.append(
            {
                "chart_type": c.chart_type or "line",
                "title": c.title,
                "description": c.subtitle,
                "x_unit": c.x_axis_label,
                "y_unit": c.y_axis_label,
                "color_hex": c.color_hex,
                "sort_order": 0 if role == "temporal" else 1,
                "points": [
                    {"label": pt.label, "value_numeric": float(pt.value_numeric), "sort_order": pt.sort_order}
                    for pt in sorted(c.points or [], key=lambda x: x.sort_order)
                ],
            }
        )
    return legacy


def _regional_kpis_admin_map(policy: ObsPolicy):
    out = {}
    for k in policy.kpis or []:
        if getattr(k, "scope", "national") != "regional" or not k.region_id:
            continue
        key = str(k.region_id)
        out.setdefault(key, []).append(kpi_admin_dict(k))
    return out


def _serialize_regional_admin(policy: ObsPolicy, year_id: int | None):
    yr_row = ObsReferenceYear.query.get(year_id) if year_id else _resolve_reference_year(None)
    yr_id = yr_row.id if yr_row else None
    enabled = []
    for link in sorted(policy.region_links or [], key=lambda x: (x.sort_order, x.id)):
        enabled.append({"region_id": link.region_id, "sort_order": link.sort_order})
    snapshots = {}
    if yr_id:
        for s in policy.region_snapshots or []:
            if s.reference_year_id != yr_id:
                continue
            charts = {}
            for ch in s.charts or []:
                charts[ch.chart_role] = {
                    "title": ch.title,
                    "subtitle": ch.subtitle,
                    "legend_label": ch.legend_label,
                    "x_axis_label": ch.x_axis_label,
                    "y_axis_label": ch.y_axis_label,
                    "points": [
                        {
                            "label": p.label,
                            "value_numeric": float(p.value_numeric),
                            "sort_order": p.sort_order,
                        }
                        for p in sorted(ch.points or [], key=lambda x: x.sort_order)
                    ],
                }
            snapshots[str(s.region_id)] = {
                "indicator_label": s.indicator_label,
                "indicator_icon": s.indicator_icon,
                "indicator_description": s.indicator_description,
                "domain_label": s.domain_label,
                "value_display": s.value_display,
                "delta_label": s.delta_label,
                "context_html": s.context_html,
                "kpi_pib": s.kpi_pib,
                "kpi_pib_sub": s.kpi_pib_sub,
                "kpi_chomage": s.kpi_chomage,
                "kpi_chomage_sub": s.kpi_chomage_sub,
                "kpi_scol": s.kpi_scol,
                "kpi_scol_sub": s.kpi_scol_sub,
                "kpi_amo": s.kpi_amo,
                "kpi_amo_sub": s.kpi_amo_sub,
                "charts": charts,
            }
    indicators = {}
    if yr_id:
        for ind in policy.indicators or []:
            if ind.scope != "regional" or ind.reference_year_id != yr_id:
                continue
            key = str(ind.region_id)
            indicators.setdefault(key, []).append(
                {
                    "chart_type": ind.chart_type,
                    "title": ind.title,
                    "description": ind.description,
                    "x_unit": ind.x_unit,
                    "y_unit": ind.y_unit,
                    "color_hex": ind.color_hex,
                    "sort_order": ind.sort_order,
                    "points": [
                        {
                            "label": pt.label,
                            "value_numeric": float(pt.value_numeric),
                            "sort_order": pt.sort_order,
                        }
                        for pt in sorted(ind.points or [], key=lambda x: x.sort_order)
                    ],
                }
            )
    regional_kpis = _regional_kpis_admin_map(policy)
    flex_regional_kpis = [
        k for k in (policy.kpis or []) if getattr(k, "scope", None) == "regional" and k.region_id
    ]
    flex_regional_inds = [
        i
        for i in (policy.indicators or [])
        if i.scope == "regional" and (not yr_id or i.reference_year_id == yr_id)
    ]
    policy_uses_flexible_regional = len(flex_regional_kpis) > 0 or len(flex_regional_inds) > 0
    regions_by_id = {link.region_id: link.region for link in (policy.region_links or []) if link.region}
    if not policy_uses_flexible_regional:
        for rid_str, snap in snapshots.items():
            try:
                rid = int(rid_str)
            except (TypeError, ValueError):
                continue
            reg = regions_by_id.get(rid)
            if not regional_kpis.get(rid_str):
                regional_kpis[rid_str] = admin_kpis_from_snapshot(snap, reg)
            if not indicators.get(rid_str):
                indicators[rid_str] = admin_indicators_from_snapshot(snap)
    portal_map_keys = []
    if yr_row:
        ws = assemble_regional_workspace(
            policy, yr_row.year, None, None
        )
        if ws:
            portal_map_keys = list(ws.get("selectableRegionKeys") or [])
    return {
        "reference_year_id": yr_id,
        "reference_year": yr_row.year if yr_row else None,
        "enabled_region_ids": [x["region_id"] for x in enabled],
        "links": enabled,
        "snapshots": snapshots,
        "indicators": indicators,
        "regional_kpis": regional_kpis,
        "policy_uses_flexible_regional": policy_uses_flexible_regional,
        "portal_selectable_map_keys": portal_map_keys,
    }


def save_regional_workspace(policy_id: int, payload: dict):
    from app.models.observatoire import (
        ObsPolicy,
        ObsPolicyRegionChart,
        ObsPolicyRegionChartPoint,
        ObsPolicyRegionLink,
        ObsPolicyRegionSnapshot,
    )

    p = ObsPolicy.query.get(policy_id)
    if not p:
        return False

    yr_id = payload.get("reference_year_id")
    if not yr_id:
        yr = _resolve_reference_year(None)
        yr_id = yr.id if yr else None
    if yr_id:
        prof = p.indicator_profile
        if not prof:
            from app.models.observatoire import ObsPolicyIndicatorProfile

            prof = ObsPolicyIndicatorProfile(policy_id=p.id)
            db.session.add(prof)
        prof.default_reference_year_id = int(yr_id)

    if payload.get("indicators") is not None or payload.get("regional_kpis") is not None:
        if not yr_id:
            return False
        save_region_links(policy_id, payload.get("enabled_region_ids") or [])
        if payload.get("regional_kpis") is not None:
            save_regional_kpis(policy_id, payload.get("regional_kpis") or {})
        if payload.get("indicators") is not None:
            save_regional_indicators(policy_id, yr_id, payload.get("indicators") or {})
        return True

    yr_id = payload.get("reference_year_id")
    if not yr_id:
        yr = _resolve_reference_year(None)
        yr_id = yr.id if yr else None
    if not yr_id:
        return False

    ObsPolicyRegionLink.query.filter_by(policy_id=p.id).delete()
    for i, rid in enumerate(payload.get("enabled_region_ids") or []):
        rid = int(rid)
        if rid < 1:
            continue
        db.session.add(
            ObsPolicyRegionLink(policy_id=p.id, region_id=rid, sort_order=i)
        )

    snapshots_in = payload.get("snapshots") or {}
    existing = ObsPolicyRegionSnapshot.query.filter_by(
        policy_id=p.id, reference_year_id=yr_id
    ).all()
    for snap_row in existing:
        db.session.delete(snap_row)
    db.session.flush()

    for region_id_str, snap_data in snapshots_in.items():
        if not snap_data:
            continue
        region_id = int(region_id_str)
        if region_id not in [int(x) for x in (payload.get("enabled_region_ids") or [])]:
            continue
        has_any = any(
            [
                _has_text(snap_data.get("value_display")),
                _has_text(snap_data.get("context_html")),
                _has_text(snap_data.get("indicator_label")),
                snap_data.get("charts"),
            ]
        )
        if not has_any:
            continue
        snap = ObsPolicyRegionSnapshot(
            policy_id=p.id,
            region_id=region_id,
            reference_year_id=yr_id,
            indicator_label=snap_data.get("indicator_label"),
            indicator_icon=snap_data.get("indicator_icon"),
            indicator_description=snap_data.get("indicator_description"),
            domain_label=snap_data.get("domain_label"),
            value_display=snap_data.get("value_display"),
            delta_label=snap_data.get("delta_label"),
            context_html=sanitize_rich_html(snap_data.get("context_html"))
            if snap_data.get("context_html")
            else None,
            kpi_pib=snap_data.get("kpi_pib"),
            kpi_pib_sub=snap_data.get("kpi_pib_sub"),
            kpi_chomage=snap_data.get("kpi_chomage"),
            kpi_chomage_sub=snap_data.get("kpi_chomage_sub"),
            kpi_scol=snap_data.get("kpi_scol"),
            kpi_scol_sub=snap_data.get("kpi_scol_sub"),
            kpi_amo=snap_data.get("kpi_amo"),
            kpi_amo_sub=snap_data.get("kpi_amo_sub"),
        )
        db.session.add(snap)
        db.session.flush()
        charts_in = snap_data.get("charts") or {}
        for role, chart_data in charts_in.items():
            if not chart_data:
                continue
            pts = chart_data.get("points") or []
            if not any(pt.get("label") for pt in pts):
                continue
            x_axis = chart_data.get("x_axis_label")
            y_axis = chart_data.get("y_axis_label")
            if role in ("compare", "breakdown"):
                x_axis = None
            if role == "breakdown":
                y_axis = None
            ch = ObsPolicyRegionChart(
                snapshot_id=snap.id,
                chart_role=role,
                title=chart_data.get("title"),
                subtitle=chart_data.get("subtitle"),
                legend_label=chart_data.get("legend_label"),
                x_axis_label=x_axis,
                y_axis_label=y_axis,
            )
            db.session.add(ch)
            db.session.flush()
            for i, pt in enumerate(pts):
                if not pt.get("label"):
                    continue
                db.session.add(
                    ObsPolicyRegionChartPoint(
                        chart_id=ch.id,
                        label=str(pt["label"]),
                        value_numeric=pt.get("value_numeric", 0),
                        sort_order=int(pt.get("sort_order") or i),
                    )
                )
    return True


def _rich_section(policy, section):
    for rt in policy.rich_texts or []:
        if rt.section == section and _has_text(rt.body_html):
            return html_to_plain_text(rt.body_html)
    return None


def _chart_to_dto(chart: ObsPolicyChart):
    points = [p for p in (chart.points or []) if p.label and p.value_numeric is not None]
    if not points:
        return None
    return {
        "labels": [p.label for p in points],
        "data": [float(p.value_numeric) for p in points],
        "color": chart.color_hex or "#006C52",
        "title": _strip(chart.title) or None,
        "subtitle": _strip(chart.subtitle) or None,
        "badgeLabel": _strip(chart.badge_label) or None,
        "xAxisLabel": _strip(chart.x_axis_label) or None,
        "yAxisLabel": _strip(chart.y_axis_label) or None,
        "chartType": chart.chart_type or "line",
    }


def assemble_indicator(policy: ObsPolicy, year: int | None = None):
    """Construit le DTO indicateur + drapeaux de visibilité (sections vides = masquées)."""
    profile = policy.indicator_profile
    domain_label = (
        (profile.domain_label_override if profile else None)
        or (policy.domain.label if policy.domain else None)
        or (policy.ministry.label if policy.ministry else None)
        or ""
    )

    ref_year = year
    if profile and profile.default_reference_year_id:
        yr = ObsReferenceYear.query.get(profile.default_reference_year_id)
        if yr and ref_year is None:
            ref_year = yr.year
    if ref_year is None:
        default = ObsReferenceYear.query.filter_by(is_default=True).first()
        ref_year = default.year if default else 2024

    indicator = {}
    visibility = {
        "hero": False,
        "kpiRow": False,
        "contextBlock": False,
        "objectivesBlock": False,
        "analysisBlock": False,
        "strategiesBlock": False,
        "chartsRow": False,
        "chartTemporal": False,
        "chartRegional": False,
        "nationalIndicators": False,
        "regionalMap": False,
        "showBadges": False,
    }

    if policy.domain:
        indicator["parentLabel"] = policy.domain.label
        indicator["parentType"] = "domain"
    elif policy.ministry:
        indicator["parentLabel"] = policy.ministry.label
        indicator["parentType"] = "ministry"
    if not indicator.get("parentLabel"):
        from app.services.obs_policy_affiliations import affiliations_payload

        aff = affiliations_payload(policy)
        if aff.get("domain"):
            indicator["parentLabel"] = aff["domain"]["label"]
            indicator["parentType"] = "domain"
        elif aff.get("ministry"):
            indicator["parentLabel"] = aff["ministry"]["label"]
            indicator["parentType"] = "ministry"

    if profile:
        if _has_text(profile.label):
            indicator["label"] = profile.label
        if _has_text(profile.icon_key):
            indicator["icon"] = profile.icon_key
        if _has_text(profile.description):
            indicator["desc"] = profile.description

    if not indicator.get("label") and _has_text(policy.title):
        indicator["label"] = policy.title

    if _has_text(policy.strategic_horizon):
        indicator["strategicHorizon"] = policy.strategic_horizon.strip()

    if domain_label:
        indicator["domain"] = domain_label

    indicator["referenceYear"] = ref_year

    yr_row = _resolve_reference_year(year if year is not None else ref_year)
    yr_num = ref_year
    yr_id = yr_row.id if yr_row else None

    national_kpis = []
    for k in sorted(policy.kpis or [], key=lambda x: x.sort_order):
        scope = getattr(k, "scope", None) or "national"
        if scope == "national" and k.region_id is None:
            dto = kpi_to_dto(k, year=yr_num, reference_year_id=yr_id)
            if dto:
                national_kpis.append(dto)
    if not national_kpis:
        kpi_by_slot = {k.slot: k for k in (policy.kpis or []) if k.slot}
        for slot in (1, 2, 3, 4):
            k = kpi_by_slot.get(slot)
            if k:
                dto = kpi_to_dto(k, year=yr_num, reference_year_id=yr_id)
                if dto:
                    national_kpis.append(dto)
                elif _has_text(k.value_display) and not getattr(k, "is_year_variable", False):
                    national_kpis.append(
                        {
                            "label": k.label or "",
                            "value": k.value_display,
                            "icon": k.icon_key or "insights",
                        }
                    )
    indicator["nationalKpis"] = [k for k in national_kpis if k]
    visibility["kpiRow"] = len(indicator["nationalKpis"]) > 0

    ctx_html = _rich_section(policy, "context")
    if not ctx_html and _has_text(policy.policy_context_plain):
        ctx_html = policy.policy_context_plain.strip()
    if ctx_html:
        indicator["ctx"] = ctx_html
        visibility["contextBlock"] = True

    obj_html = _rich_section(policy, "objectives")
    if obj_html:
        indicator["objectiveCtx"] = obj_html
        visibility["objectivesBlock"] = True

    strategies = []
    for t in sorted(policy.analysis_tiles or [], key=lambda x: x.sort_order):
        if not _strategy_tile_has_content(t):
            continue
        strategies.append(
            {
                "label": t.label or "",
                "value": t.value_display or "",
                "sub": t.subtitle or "",
            }
        )
    if strategies:
        indicator["strategies"] = strategies
        indicator["analysisCards"] = strategies
        visibility["strategiesBlock"] = True
        visibility["analysisBlock"] = True

    national_inds = []
    for ind in sorted(policy.indicators or [], key=lambda x: x.sort_order):
        if ind.scope == "national":
            dto = indicator_to_dto(ind)
            if dto:
                national_inds.append(dto)
    if not national_inds:
        charts = {c.chart_role: c for c in (policy.charts or [])}
        for role in ("temporal", "regional"):
            c = _chart_to_dto(charts.get(role)) if role in charts else None
            if c:
                national_inds.append(
                    {
                        "id": role,
                        "chartType": c.get("chartType") or ("line" if role == "temporal" else "bar"),
                        "title": c.get("title"),
                        "description": c.get("subtitle"),
                        "xAxisLabel": c.get("xAxisLabel"),
                        "yAxisLabel": c.get("yAxisLabel"),
                        "color": c.get("color"),
                        "labels": c["labels"],
                        "data": c["data"],
                    }
                )
    indicator["nationalIndicators"] = national_inds
    visibility["nationalIndicators"] = len(national_inds) > 0
    for idx, dto in enumerate(national_inds[:2]):
        key = f"chart{idx + 1}"
        indicator[key] = {
            "labels": dto["labels"],
            "data": dto["data"],
            "color": dto.get("color") or "#006C52",
        }
        indicator[f"{key}Meta"] = {
            "title": dto.get("title"),
            "subtitle": dto.get("description"),
            "xAxisLabel": dto.get("xAxisLabel"),
            "yAxisLabel": dto.get("yAxisLabel"),
            "chartType": dto.get("chartType"),
        }
    visibility["chartTemporal"] = len(national_inds) >= 1
    visibility["chartRegional"] = len(national_inds) >= 2
    visibility["chartsRow"] = len(national_inds) > 0

    visibility["hero"] = bool(
        indicator.get("label") or indicator.get("desc") or indicator.get("parentLabel")
    )
    visibility["tripleContext"] = (
        visibility["contextBlock"]
        or visibility["objectivesBlock"]
        or visibility["strategiesBlock"]
    )

    has_content = (
        visibility["hero"]
        or visibility["kpiRow"]
        or visibility["chartsRow"]
        or visibility["tripleContext"]
    )
    if not has_content:
        return {"indicator": None, "visibility": visibility}

    return {"indicator": indicator, "visibility": visibility}


def assemble_policy_documents(policy: ObsPolicy) -> list:
    from app.services.observatoire_flexible import document_to_dto

    out = []
    for doc in sorted(policy.documents or [], key=lambda x: x.id):
        if not _has_text(doc.title):
            continue
        st = (doc.source_type or "link").lower()
        if st == "pdf" and not doc.file_path:
            continue
        if st != "pdf" and not _strip(doc.url):
            continue
        out.append(document_to_dto(doc))
    return out


def get_public_policy_bundle(slug: str, year: int | None = None, *, require_published: bool = True):
    from app.models.observatoire import OBS_INDICATOR_STATUS_PUBLISHED

    policy = _policy_query_full().filter_by(slug=slug).first()
    if not policy:
        return None
    if require_published and policy.workflow_status != OBS_INDICATOR_STATUS_PUBLISHED:
        return None
    return _assemble_policy_preview_bundle(policy, year)


def get_admin_policy_preview_bundle(policy_id: int, year: int | None = None):
    """Aperçu type portail public, y compris brouillon / en revue / rejeté."""
    policy = _policy_query_full().get(policy_id)
    if not policy:
        return None
    return _assemble_policy_preview_bundle(policy, year)


def _assemble_policy_preview_bundle(policy: ObsPolicy, year: int | None = None):
    aff = affiliations_payload(policy)

    domain_dto = None
    if aff.get("domain"):
        first_dom = ObsDomain.query.get(aff["domain"]["id"])
        domain_dto = {
            "key": aff["domain"]["slug"],
            "label": aff["domain"]["label"],
            "icon": first_dom.icon_key if first_dom else "folder",
            "dashboardScope": "domain",
        }
    ministry_dto = None
    if aff.get("ministry"):
        first_min = ObsMinistry.query.get(aff["ministry"]["id"])
        ministry_dto = {
            "key": aff["ministry"]["slug"],
            "abbr": aff["ministry"].get("abbr") or (first_min.abbr if first_min else ""),
            "label": aff["ministry"]["label"],
            "icon": first_min.icon_key if first_min else "account_balance",
            "dashboardScope": "ministry",
        }

    documents = assemble_policy_documents(policy)
    policy_dto = {
        "id": policy.slug,
        "slug": policy.slug,
        "title": policy.title,
        "context": policy.policy_context_plain if _has_text(policy.policy_context_plain) else None,
        "strategicHorizon": policy.strategic_horizon.strip()
        if _has_text(policy.strategic_horizon)
        else None,
    }

    dom_icon = domain_dto["icon"] if domain_dto else None
    dom_label = domain_dto["label"] if domain_dto else None
    if not dom_label and ministry_dto:
        dom_label = ministry_dto["label"]
    regional_workspace = assemble_regional_workspace(policy, year, dom_icon, dom_label)
    assembled = assemble_indicator(policy, year)
    indicator = assembled["indicator"]
    visibility = dict(assembled["visibility"])
    if regional_workspace and regional_workspace.get("linkedRegionKeys"):
        visibility["regionalMap"] = True
    if indicator is None and (_has_text(policy.title) or documents or visibility.get("regionalMap")):
        parent_label = dom_label or ministry_dto["label"] if ministry_dto else None
        indicator = {
            "label": policy.title,
            "parentLabel": parent_label,
            "referenceYear": year or visibility.get("referenceYear") or 2024,
        }
        if _has_text(policy.strategic_horizon):
            indicator["strategicHorizon"] = policy.strategic_horizon.strip()
        visibility["hero"] = True

    return {
        "policy": policy_dto,
        "domain": domain_dto,
        "ministry": ministry_dto,
        "domains": aff.get("domains") or [],
        "ministries": aff.get("ministries") or [],
        "indicator": indicator,
        "visibility": visibility,
        "regionalWorkspace": regional_workspace,
        "displayProfile": policy.display_profile,
        "documents": documents,
        "workflow_status": policy.workflow_status,
        "rejection_reason": policy.rejection_reason,
    }


def policy_admin_detail(policy_id: int, *, regional_year_id: int | None = None):
    p = _policy_query_full().get(policy_id)
    if not p:
        return None
    return _serialize_policy_admin(p, regional_year_id=regional_year_id)


def _serialize_policy_admin(p: ObsPolicy, *, regional_year_id: int | None = None):
    from app.services.observatoire_flexible import document_admin_dict

    texts = {}
    for t in p.rich_texts or []:
        if t.section in ("context", "objectives"):
            texts[t.section] = html_to_plain_text(t.body_html) if t.body_html else ""
        else:
            texts[t.section] = t.body_html or ""
    charts = {}
    for c in p.charts or []:
        charts[c.chart_role] = {
            "id": c.id,
            "chart_role": c.chart_role,
            "title": c.title,
            "subtitle": c.subtitle,
            "badge_label": c.badge_label,
            "x_axis_label": c.x_axis_label,
            "y_axis_label": c.y_axis_label,
            "color_hex": c.color_hex,
            "chart_type": c.chart_type,
            "points": [
                {
                    "id": pt.id,
                    "label": pt.label,
                    "value_numeric": float(pt.value_numeric),
                    "sort_order": pt.sort_order,
                }
                for pt in sorted(c.points or [], key=lambda x: x.sort_order)
            ],
        }
    prof = p.indicator_profile
    aff = affiliations_payload(p)
    from app.services.obs_indicateur_workflow import workflow_meta

    return {
        "id": p.id,
        "slug": p.slug,
        "title": p.title,
        "domain_id": aff["domain_id"],
        "ministry_id": aff["ministry_id"],
        "domain_ids": aff["domain_ids"],
        "ministry_ids": aff["ministry_ids"],
        "sort_order_domain": p.sort_order_domain,
        "sort_order_ministry": p.sort_order_ministry,
        "display_profile": p.display_profile,
        "policy_context_plain": p.policy_context_plain,
        "strategic_horizon": p.strategic_horizon,
        **workflow_meta(p),
        "domain": aff["domain"],
        "ministry": aff["ministry"],
        "domains": aff["domains"],
        "ministries": aff["ministries"],
        "indicator_profile": {
            "label": prof.label,
            "icon_key": prof.icon_key,
            "description": prof.description,
            "domain_label_override": prof.domain_label_override,
            "badge_status": prof.badge_status,
            "badge_source": prof.badge_source,
            "default_reference_year_id": prof.default_reference_year_id,
        }
        if prof
        else None,
        "national_kpis": [
            kpi_admin_dict(k)
            for k in sorted(p.kpis or [], key=lambda x: x.sort_order)
            if (getattr(k, "scope", None) or "national") == "national" and not k.region_id
        ],
        "regional_kpis": _regional_kpis_admin_map(p),
        "kpis": [
            {
                "id": k.id,
                "slot": k.slot,
                "scope": getattr(k, "scope", "national"),
                "region_id": k.region_id,
                "label": k.label,
                "value_display": k.value_display,
                "subtitle": k.subtitle,
                "gap_label": k.gap_label,
                "trend": k.trend,
                "icon_key": k.icon_key,
                "sort_order": k.sort_order,
            }
            for k in sorted(p.kpis or [], key=lambda x: (x.slot or 0, x.sort_order))
        ],
        "rich_texts": texts,
        "strategies": [
            {
                "id": t.id,
                "label": t.label,
                "value_display": t.value_display,
                "subtitle": t.subtitle,
                "sort_order": t.sort_order,
            }
            for t in sorted(p.analysis_tiles or [], key=lambda x: x.sort_order)
        ],
        "national_indicators": _national_indicators_admin_list(p),
        "analysis_tiles": [
            {
                "id": t.id,
                "label": t.label,
                "value_display": t.value_display,
                "subtitle": t.subtitle,
                "sort_order": t.sort_order,
            }
            for t in sorted(p.analysis_tiles or [], key=lambda x: x.sort_order)
        ],
        "charts": charts,
        "regional": _serialize_regional_admin(
            p,
            regional_year_id
            or (p.indicator_profile.default_reference_year_id if p.indicator_profile else None),
        ),
        "documents": [
            document_admin_dict(d)
            for d in sorted(p.documents or [], key=lambda x: x.id)
        ],
    }
