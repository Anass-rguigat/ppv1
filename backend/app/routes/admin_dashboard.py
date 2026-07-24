"""Vue agrégée IMS — tableau de bord administrateur."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from sqlalchemy import func
from sqlalchemy.orm import joinedload

from app.extensions import db
from app.models import (
    AuditLog,
    ChecklistAdoptionSubmission,
    Department,
    EvaluationNoteSubmission,
    FormalisationSubmission,
    InterdependanceSubmission,
    PartiePrenanteSubmission,
    PolitiquePublique,
    ProblematiqueSubmission,
    RisqueSubmission,
    Role,
    RoleName,
    User,
    ValidationCadrageSubmission,
)
from app.models.observatoire import (
    OBS_INDICATOR_STATUS_DRAFT,
    OBS_INDICATOR_STATUS_IN_REVIEW,
    OBS_INDICATOR_STATUS_PUBLISHED,
    OBS_INDICATOR_STATUS_REJECTED,
    OBS_INDICATOR_STATUS_VALIDATED,
    ObsCartographyNode,
    ObsDomain,
    ObsMinistry,
    ObsPolicy,
    ObsPolicyInterdependenceEntry,
    ObsPolicyRiskEntry,
    ObsPolicyStakeholderEntry,
    ObsPortalNewsItem,
    ObsPortalPageContent,
    ObsReferenceYear,
)
from app.security.decorators import current_user, reject_if_actor_blocked, role_required
from app.security.rbac import forbidden, is_admin
from app.services.notification_service import _validator_notifications_base_query

admin_dashboard_bp = Blueprint("admin_dashboard", __name__, url_prefix="/api/admin")

_PUBLISHABLE_MODULE_KEYS = frozenset(
    {
        "phase1:interdependances",
        "phase1:parties-prenantes",
        "phase1:risques",
    }
)

_SUBMISSION_MODULES: list[tuple[str, str, str, type]] = [
    ("phase1:interdependances", "Interdépendances", "/ims/cncpp/phase1/interdependances/list", InterdependanceSubmission),
    ("phase1:parties-prenantes", "Parties prenantes", "/ims/cncpp/phase1/parties-prenantes/list", PartiePrenanteSubmission),
    ("phase1:risques", "Risques", "/ims/cncpp/phase1/risques/list", RisqueSubmission),
    ("phase1:validation-cadrage", "Validation cadrage", "/ims/cncpp/phase1/validation/list", ValidationCadrageSubmission),
    ("phase1:problematiques", "Problématiques", "/ims/cncpp/phase1/problematiques-et-objectifs/list", ProblematiqueSubmission),
    ("phase2:evaluation-note", "Évaluation ex ante", "/ims/cncpp/phase2/evaluation-note/list", EvaluationNoteSubmission),
    ("phase2:formalisation-ex-ante", "Formalisation ex ante", "/ims/cncpp/phase2/formalisation-ex-ante/list", FormalisationSubmission),
    ("phase3:checklist-adoption", "Checklist adoption", "/ims/cncpp/phase3/checklist-adoption/list", ChecklistAdoptionSubmission),
]

_OBS_MODULES: list[tuple[str, str, str]] = [
    ("obs-policies", "Indicateurs politique", "/ims/observatoire/politiques"),
    ("obs-domains", "Domaines d'action", "/ims/observatoire/domaines"),
    ("obs-ministries", "Ministères", "/ims/observatoire/ministeres"),
    ("obs-years", "Années de référence", "/ims/observatoire/annees"),
    ("obs-news", "Actualités & ressources", "/ims/observatoire/actualites"),
    ("obs-cartography", "Cartographie", "/ims/observatoire/cartographie/domaines"),
    ("obs-interdependence", "Matrices interdépendances", "/ims/observatoire/contenu/interdependances"),
    ("obs-stakeholders", "Matrices parties prenantes", "/ims/observatoire/contenu/parties-prenantes"),
    ("obs-risks", "Matrices risques", "/ims/observatoire/contenu/risques"),
    ("obs-portal-content", "Contenu pages portail", "/ims/observatoire/contenu/home"),
]

_SECURITY_ACTIONS = frozenset(
    {"login", "login_failed", "logout", "token_rotation", "refresh_token_replay"}
)

_CATEGORY_LABELS = {
    "cncpp": "CNCPP",
    "observatoire": "CMS",
    "security": "Sécurité",
    "user": "Utilisateurs",
    "department": "Départements",
    "notification": "Notifications",
}

_ACTIVITY_CATEGORY_ORDER = (
    "cncpp",
    "observatoire",
    "user",
    "department",
    "notification",
    "security",
)


def _submission_stats(model: type) -> dict:
    q = model.query.filter(model.deleted_at.is_(None))
    total = q.count()
    in_review = q.filter(model.status == "in_review").count()
    validated = q.filter(model.status == "validated").count()
    rejected = q.filter(model.status == "rejected").count()
    published = q.filter(model.status == "published").count()
    return {
        "total": total,
        "in_review": in_review,
        "validated": validated,
        "rejected": rejected,
        "published": published,
    }


def _distinct_policy_count(entry_model) -> int:
    return (
        db.session.query(func.count(func.distinct(entry_model.obs_policy_id))).scalar() or 0
    )


def _audit_category(entity_type: str | None, action: str | None) -> str | None:
    et = (entity_type or "").lower()
    act = action or ""
    if act in _SECURITY_ACTIONS or et == "auth":
        return "security"
    if et.startswith("obs_"):
        return "observatoire"
    if et.startswith("phase") or et == "politique_publique":
        return "cncpp"
    if et in ("user", "role"):
        return "user"
    if et in ("department", "departments"):
        return "department"
    if et == "notification":
        return "notification"
    return None


def _indicateurs_overview() -> dict:
    rows = (
        db.session.query(ObsPolicy.workflow_status, func.count(ObsPolicy.id))
        .group_by(ObsPolicy.workflow_status)
        .all()
    )
    by_status = {status: count for status, count in rows}
    draft = by_status.get(OBS_INDICATOR_STATUS_DRAFT, 0)
    in_review = by_status.get(OBS_INDICATOR_STATUS_IN_REVIEW, 0)
    rejected = by_status.get(OBS_INDICATOR_STATUS_REJECTED, 0)
    validated = by_status.get(OBS_INDICATOR_STATUS_VALIDATED, 0)
    published = by_status.get(OBS_INDICATOR_STATUS_PUBLISHED, 0)
    total = draft + in_review + rejected + validated + published
    return {
        "total": total,
        "draft": draft,
        "in_review": in_review,
        "rejected": rejected,
        "validated": validated,
        "published": published,
        "listPath": "/ims/observatoire/politiques",
    }


def _portal_content_overview() -> dict:
    pages = (
        ObsPortalPageContent.query.order_by(ObsPortalPageContent.page_key.asc()).all()
    )
    return {
        "configuredPages": len(pages),
        "listPath": "/ims/observatoire/contenu/home",
        "pages": [
            {
                "pageKey": p.page_key,
                "updatedAt": p.updated_at.isoformat() if p.updated_at else None,
            }
            for p in pages
        ],
    }


def _observatoire_totals(portal_pages_count: int = 0) -> dict:
    policies_active = ObsPolicy.query.count()
    domains = ObsDomain.query.count()
    ministries = ObsMinistry.query.count()
    years = ObsReferenceYear.query.count()
    news = ObsPortalNewsItem.query.count()
    cartography_domains = (
        db.session.query(func.count(func.distinct(ObsCartographyNode.obs_domain_id))).scalar() or 0
    )
    interdependence = _distinct_policy_count(ObsPolicyInterdependenceEntry)
    stakeholders = _distinct_policy_count(ObsPolicyStakeholderEntry)
    risks = _distinct_policy_count(ObsPolicyRiskEntry)
    return {
        "policiesActive": policies_active,
        "domains": domains,
        "ministries": ministries,
        "referenceYears": years,
        "portalNews": news,
        "cartographyDomains": cartography_domains,
        "interdependenceMatrices": interdependence,
        "stakeholderMatrices": stakeholders,
        "riskMatrices": risks,
        "portalPages": portal_pages_count,
    }


def _observatoire_overview(portal_pages_count: int = 0) -> dict:
    totals = _observatoire_totals(portal_pages_count)
    module_counts = {
        "obs-policies": totals["policiesActive"],
        "obs-domains": totals["domains"],
        "obs-ministries": totals["ministries"],
        "obs-years": totals["referenceYears"],
        "obs-news": totals["portalNews"],
        "obs-cartography": totals["cartographyDomains"],
        "obs-interdependence": totals["interdependenceMatrices"],
        "obs-stakeholders": totals["stakeholderMatrices"],
        "obs-risks": totals["riskMatrices"],
        "obs-portal-content": totals["portalPages"],
    }
    modules = [
        {
            "key": key,
            "label": label,
            "listPath": list_path,
            "count": module_counts.get(key, 0),
        }
        for key, label, list_path in _OBS_MODULES
    ]
    return {"totals": totals, "modules": modules}


def _audit_summary(since_days: int = 7) -> dict:
    now = datetime.now(timezone.utc)
    since = now - timedelta(days=since_days)
    last_period = AuditLog.query.filter(AuditLog.timestamp >= since).count()
    total = AuditLog.query.count()
    failed_logins = AuditLog.query.filter(
        AuditLog.action == "login_failed",
        AuditLog.timestamp >= since,
    ).count()
    return {
        "last7Days": last_period,
        "total": total,
        "failedLogins7Days": failed_logins,
    }


def _activity_pulse(since_days: int = 7) -> dict:
    now = datetime.now(timezone.utc)
    since = now - timedelta(days=since_days)
    rows = AuditLog.query.filter(AuditLog.timestamp >= since).all()
    by_category = {k: 0 for k in _ACTIVITY_CATEGORY_ORDER}
    daily: dict[str, int] = {}
    for row in rows:
        cat = _audit_category(row.entity_type, row.action)
        if cat:
            by_category[cat] = by_category.get(cat, 0) + 1
        if row.timestamp:
            day = row.timestamp.date().isoformat()
            daily[day] = daily.get(day, 0) + 1
    daily_series = []
    for offset in range(since_days - 1, -1, -1):
        day = (now - timedelta(days=offset)).date().isoformat()
        daily_series.append({"date": day, "count": daily.get(day, 0)})
    return {"total": len(rows), "byCategory": by_category, "daily": daily_series}


def _attention_items(
    *,
    notifications_pending: int,
    submission_totals: dict,
    failed_logins: int,
    rejected_count: int,
    indicateurs: dict,
    publish_ready_count: int,
) -> list[dict]:
    items: list[dict] = []
    in_review = submission_totals.get("in_review", 0)
    indicateurs_review = indicateurs.get("in_review", 0)

    if in_review > 0:
        items.append(
            {
                "severity": "high" if in_review >= 5 else "medium",
                "category": "cncpp",
                "categoryLabel": _CATEGORY_LABELS["cncpp"],
                "title": f"{in_review} saisie{'s' if in_review > 1 else ''} CNCPP en attente de validation",
                "detail": "Des dossiers soumis par les départements attendent une décision des validateurs.",
                "link": "/ims/cncpp",
                "count": in_review,
            }
        )

    if indicateurs_review > 0:
        items.append(
            {
                "severity": "high" if indicateurs_review >= 5 else "medium",
                "category": "observatoire",
                "categoryLabel": _CATEGORY_LABELS["observatoire"],
                "title": f"{indicateurs_review} indicateur{'s' if indicateurs_review > 1 else ''} en attente de validation",
                "detail": "Des indicateurs politique publique attendent une décision avant publication.",
                "link": "/ims/observatoire/politiques",
                "count": indicateurs_review,
            }
        )

    if publish_ready_count > 0:
        items.append(
            {
                "severity": "medium",
                "category": "cncpp",
                "categoryLabel": _CATEGORY_LABELS["cncpp"],
                "title": f"{publish_ready_count} matrice{'s' if publish_ready_count > 1 else ''} validée{'s' if publish_ready_count > 1 else ''} prête{'s' if publish_ready_count > 1 else ''} à publier",
                "detail": "Interdépendances, parties prenantes ou risques validés et non encore publiés sur le portail.",
                "link": "/ims/cncpp",
                "count": publish_ready_count,
            }
        )

    if notifications_pending > 0:
        items.append(
            {
                "severity": "medium" if notifications_pending >= 3 else "low",
                "category": "notification",
                "categoryLabel": _CATEGORY_LABELS["notification"],
                "title": f"{notifications_pending} alerte{'s' if notifications_pending > 1 else ''} validateur non traitée{'s' if notifications_pending > 1 else ''}",
                "detail": "Des notifications de validation restent ouvertes dans le centre de notifications.",
                "link": "/ims/notifications",
                "count": notifications_pending,
            }
        )

    if failed_logins > 0:
        items.append(
            {
                "severity": "high" if failed_logins >= 3 else "medium",
                "category": "security",
                "categoryLabel": _CATEGORY_LABELS["security"],
                "title": f"{failed_logins} tentative{'s' if failed_logins > 1 else ''} de connexion refusée{'s' if failed_logins > 1 else ''} (7 j)",
                "detail": "Des identifiants incorrects ont été utilisés — consultez le journal d'audit sécurité.",
                "link": "/ims/logs",
                "count": failed_logins,
            }
        )

    if rejected_count > 0 and in_review == 0:
        items.append(
            {
                "severity": "low",
                "category": "cncpp",
                "categoryLabel": _CATEGORY_LABELS["cncpp"],
                "title": f"{rejected_count} saisie{'s' if rejected_count > 1 else ''} CNCPP refusée{'s' if rejected_count > 1 else ''}",
                "detail": "Des dossiers ont été rejetés et peuvent nécessiter un suivi avec les départements concernés.",
                "link": "/ims/cncpp",
                "count": rejected_count,
            }
        )

    return items


def _domain_status(indicators: list[dict]) -> str:
    if any(i.get("alert") for i in indicators):
        return "attention"
    if all(i.get("value", 0) == 0 for i in indicators):
        return "inactive"
    return "ok"


def _platform_domains(
    *,
    politiques_active: int,
    submission_totals: dict,
    obs_totals: dict,
    indicateurs: dict,
    users_active: int,
    departments_active: int,
    audit_last_7: int,
) -> list[dict]:
    cncpp_indicators = [
        {"label": "Politiques actives", "value": politiques_active},
        {
            "label": "Saisies en revue",
            "value": submission_totals.get("in_review", 0),
            "alert": submission_totals.get("in_review", 0) > 0,
        },
        {"label": "Publiés portail", "value": submission_totals.get("published", 0)},
    ]
    matrix_count = (
        obs_totals.get("interdependenceMatrices", 0)
        + obs_totals.get("stakeholderMatrices", 0)
        + obs_totals.get("riskMatrices", 0)
    )
    obs_indicators = [
        {"label": "Indicateurs publiés", "value": indicateurs.get("published", 0)},
        {
            "label": "Indicateurs en revue",
            "value": indicateurs.get("in_review", 0),
            "alert": indicateurs.get("in_review", 0) > 0,
        },
        {"label": "Matrices / pages CMS", "value": matrix_count + obs_totals.get("portalPages", 0)},
    ]
    gov_indicators = [
        {"label": "Utilisateurs actifs", "value": users_active},
        {"label": "Départements actifs", "value": departments_active},
        {"label": "Événements audit (7 j)", "value": audit_last_7},
    ]

    obs_status = _domain_status(obs_indicators)
    cncpp_status = _domain_status(cncpp_indicators)

    return [
        {
            "key": "cncpp",
            "name": "Cycle CNCPP",
            "description": "Élaboration, validation et publication des outils de cadrage",
            "status": cncpp_status,
            "statusLabel": {
                "ok": "Normal",
                "attention": "Action requise",
                "inactive": "Peu d'activité",
            }[cncpp_status],
            "link": "/ims/cncpp",
            "indicators": cncpp_indicators,
        },
        {
            "key": "observatoire",
            "name": "Observatoire portail",
            "description": "Indicateurs, contenus éditoriaux et matrices publiques",
            "status": obs_status,
            "statusLabel": {
                "ok": "Normal",
                "attention": "Action requise",
                "inactive": "Contenu limité",
            }[obs_status],
            "link": "/ims/observatoire/politiques",
            "indicators": obs_indicators,
        },
        {
            "key": "governance",
            "name": "Gouvernance & sécurité",
            "description": "Comptes, structures organisationnelles et traçabilité",
            "status": "ok" if users_active > 0 else "inactive",
            "statusLabel": "Normal" if users_active > 0 else "Peu d'activité",
            "link": "/ims/users",
            "indicators": gov_indicators,
        },
    ]


def _executive_brief(
    *,
    users_active: int,
    departments_active: int,
    submission_totals: dict,
    obs_totals: dict,
    indicateurs: dict,
    audit_last_7: int,
    attention_items: list[dict],
) -> dict:
    in_review = submission_totals.get("in_review", 0)
    total_sub = submission_totals.get("total", 0)
    validated = submission_totals.get("validated", 0)
    published = submission_totals.get("published", 0)
    ind_published = indicateurs.get("published", 0)
    ind_review = indicateurs.get("in_review", 0)

    health = "ok"
    if any(i["severity"] == "high" for i in attention_items):
        health = "attention"
    elif attention_items:
        health = "attention"

    lines = [
        (
            f"{users_active} utilisateur{'s' if users_active > 1 else ''} actif"
            f"{'s' if users_active > 1 else ''} réparti"
            f"{'s' if users_active > 1 else ''} sur {departments_active} département"
            f"{'s' if departments_active > 1 else ''} opérationnel"
            f"{'s' if departments_active > 1 else ''}."
        ),
    ]

    if total_sub == 0:
        lines.append("Aucune saisie CNCPP n'est enregistrée pour le moment.")
    elif in_review > 0:
        lines.append(
            f"Le cycle CNCPP compte {total_sub} saisie{'s' if total_sub > 1 else ''} active"
            f"{'s' if total_sub > 1 else ''} : {in_review} en attente de validation, "
            f"{published} publiée{'s' if published > 1 else ''} sur le portail."
        )
    else:
        lines.append(
            f"Le cycle CNCPP est à jour : {validated} validée{'s' if validated > 1 else ''}, "
            f"{published} publiée{'s' if published > 1 else ''} sur le portail "
            f"(sur {total_sub} saisie{'s' if total_sub > 1 else ''} active{'s' if total_sub > 1 else ''})."
        )

    if ind_published == 0 and indicateurs.get("total", 0) == 0:
        lines.append("Aucun indicateur politique publique n'est encore enregistré.")
    elif ind_review > 0:
        lines.append(
            f"Les indicateurs comptent {ind_published} publié{'s' if ind_published > 1 else ''} "
            f"et {ind_review} en attente de validation "
            f"({obs_totals.get('domains', 0)} domaine{'s' if obs_totals.get('domains', 0) > 1 else ''} d'action)."
        )
    else:
        lines.append(
            f"L'Observatoire diffuse {ind_published} indicateur{'s' if ind_published > 1 else ''} publié"
            f"{'s' if ind_published > 1 else ''} et {obs_totals.get('portalPages', 0)} page"
            f"{'s' if obs_totals.get('portalPages', 0) > 1 else ''} de contenu portail."
        )

    lines.append(
        f"{audit_last_7} événement{'s' if audit_last_7 > 1 else ''} "
        f"{'ont' if audit_last_7 > 1 else 'a'} été tracé{'s' if audit_last_7 > 1 else ''} "
        f"dans le journal d'audit sur les 7 derniers jours."
    )

    return {
        "health": health,
        "healthLabel": "Points de vigilance" if health == "attention" else "Système opérationnel",
        "lines": lines,
        "attentionCount": len(attention_items),
    }


@admin_dashboard_bp.get("/dashboard-overview")
@jwt_required()
@role_required(RoleName.ADMIN)
def dashboard_overview():
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if not is_admin(user):
        return forbidden("Tableau de bord réservé aux administrateurs.")

    users_active = User.query.filter_by(is_active=True).count()
    users_total = User.query.count()
    by_role_rows = (
        db.session.query(Role.name, func.count(User.id))
        .join(User, User.role_id == Role.id)
        .filter(User.is_active.is_(True))
        .group_by(Role.name)
        .all()
    )
    users_by_role = {name: count for name, count in by_role_rows}

    departments_active = Department.query.filter_by(is_archived=False).count()
    departments_archived = Department.query.filter_by(is_archived=True).count()
    politiques_active = PolitiquePublique.query.filter(
        PolitiquePublique.deleted_at.is_(None)
    ).count()
    politiques_archived = PolitiquePublique.query.filter(
        PolitiquePublique.deleted_at.is_not(None)
    ).count()

    submission_modules = []
    submission_totals = {
        "total": 0,
        "in_review": 0,
        "validated": 0,
        "rejected": 0,
        "published": 0,
    }
    publish_ready_count = 0
    for key, label, list_path, model in _SUBMISSION_MODULES:
        stats = _submission_stats(model)
        submission_modules.append({"key": key, "label": label, "listPath": list_path, **stats})
        for k in submission_totals:
            submission_totals[k] += stats[k]
        if key in _PUBLISHABLE_MODULE_KEYS:
            publish_ready_count += stats.get("validated", 0)

    notifications_pending = _validator_notifications_base_query(include_resolved=False).count()
    portal_content = _portal_content_overview()
    observatoire = _observatoire_overview(portal_content["configuredPages"])
    obs_totals = observatoire["totals"]
    indicateurs = _indicateurs_overview()
    audit = _audit_summary()
    activity_pulse = _activity_pulse()

    attention_items = _attention_items(
        notifications_pending=notifications_pending,
        submission_totals=submission_totals,
        failed_logins=audit["failedLogins7Days"],
        rejected_count=submission_totals.get("rejected", 0),
        indicateurs=indicateurs,
        publish_ready_count=publish_ready_count,
    )

    platform_domains = _platform_domains(
        politiques_active=politiques_active,
        submission_totals=submission_totals,
        obs_totals=obs_totals,
        indicateurs=indicateurs,
        users_active=users_active,
        departments_active=departments_active,
        audit_last_7=audit["last7Days"],
    )

    executive_brief = _executive_brief(
        users_active=users_active,
        departments_active=departments_active,
        submission_totals=submission_totals,
        obs_totals=obs_totals,
        indicateurs=indicateurs,
        audit_last_7=audit["last7Days"],
        attention_items=attention_items,
    )

    recent_logs = (
        AuditLog.query.options(joinedload(AuditLog.user))
        .order_by(AuditLog.timestamp.desc())
        .limit(15)
        .all()
    )

    recent_activity = []
    for row in recent_logs:
        actor = getattr(row, "user", None)
        category = _audit_category(row.entity_type, row.action)
        recent_activity.append(
            {
                "id": row.id,
                "action": row.action,
                "entity_type": row.entity_type,
                "entity_id": row.entity_id,
                "timestamp": row.timestamp.isoformat() if row.timestamp else None,
                "username": actor.username if actor else row.meta.get("username") if row.meta else None,
                "full_name": actor.full_name if actor else None,
                "meta": row.meta or {},
                "category": category,
                "categoryLabel": _CATEGORY_LABELS.get(category) if category else None,
            }
        )

    publishable_modules = [
        m for m in submission_modules if m["key"] in _PUBLISHABLE_MODULE_KEYS
    ]

    return jsonify(
        {
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "executiveBrief": executive_brief,
            "attentionItems": attention_items,
            "platformDomains": platform_domains,
            "activityPulse": activity_pulse,
            "users": {
                "total": users_total,
                "active": users_active,
                "byRole": users_by_role,
            },
            "departments": {
                "active": departments_active,
                "archived": departments_archived,
            },
            "politiques": {
                "active": politiques_active,
                "archived": politiques_archived,
            },
            "submissions": {
                "totals": submission_totals,
                "modules": submission_modules,
                "publishable": {
                    "published": sum(m["published"] for m in publishable_modules),
                    "validatedReady": publish_ready_count,
                    "modules": publishable_modules,
                },
            },
            "indicateurs": indicateurs,
            "portalContent": portal_content,
            "observatoire": observatoire,
            "audit": audit,
            "notifications": {"pending": notifications_pending},
            "recentActivity": recent_activity,
        }
    )
