from app.extensions import db
from app.models import AuditLog

DECISION_STATUS_TO_AUDIT_ACTION = {
    "validated": "accepted",
    "rejected": "rejected",
    "in_review": "pending",
}

# Référence des actions enregistrées dans le journal (documentation / filtres).
KNOWN_AUDIT_ACTIONS = (
    "create",
    "update",
    "delete",
    "archive",
    "restore",
    "accepted",
    "rejected",
    "pending",
    "submitted",
    "published",
    "unpublished",
    "login",
    "login_failed",
    "logout",
    "token_rotation",
    "refresh_token_replay",
    "notification_read",
    "notifications_read_all",
    "notification_created",
    "notification_resolved",
)

KNOWN_ENTITY_TYPES = (
    "user",
    "auth",
    "department",
    "notification",
    "politique_publique",
    "phase1:interdependances",
    "phase1:parties-prenantes",
    "phase1:risques",
    "phase1:validation-cadrage",
    "phase1:problematiques",
    "phase2:evaluation-note",
    "phase2:formalisation-ex-ante",
    "phase3:checklist-adoption",
    "obs_seed_pne",
    "obs_cartography",
    "obs_interdependence",
    "obs_stakeholder",
    "obs_risk",
    "obs_domain",
    "obs_ministry",
    "obs_policy",
    "obs_policy_document_file",
    "obs_reference_year",
    "obs_portal_news",
    "obs_portal_page_content",
    "obs_portal_page_content_asset",
)


def write_audit_log(user_id, action, entity_type, entity_id, meta=None, *, commit=False):
    """Enregistre une action dans le journal. Le caller doit committer sauf commit=True."""
    log = AuditLog(
        user_id=user_id,
        action=action,
        entity_type=entity_type,
        entity_id=str(entity_id),
        meta=meta or {},
    )
    db.session.add(log)
    if commit:
        db.session.commit()
    return log


def audit_submission_action_for_save(*, is_create: bool, initial_or_previous_status: str | None = None, reopened_after_rejection: bool = False) -> str:
    """Action audit pour création / correction CNCPP (soumission vs simple édition)."""
    if is_create:
        return "submitted" if initial_or_previous_status == "in_review" else "create"
    if reopened_after_rejection:
        return "submitted"
    return "update"


def audit_login_failed(*, user_id=None, username=None, meta=None):
    payload = {"username": username, **(meta or {})}
    write_audit_log(
        user_id,
        "login_failed",
        "auth",
        str(username or user_id or "unknown"),
        payload,
    )


def obs_audit_meta(**fields):
    return {k: v for k, v in fields.items() if v is not None and v != ""}


def submission_audit_meta(sub, **extra):
    meta = {}
    status = getattr(sub, "status", None)
    if status is not None:
        meta["status"] = status
    pid = getattr(sub, "politique_publique_id", None)
    if pid is not None:
        meta["politique_publique_id"] = pid
    meta.update(extra)
    return meta


def audit_submission(user_id, action, entity_type, submission_id, *, meta=None):
    write_audit_log(user_id, action, entity_type, submission_id, meta or {})


def audit_submission_decision(user_id, entity_type, submission_id, decision_status, *, meta=None):
    action = DECISION_STATUS_TO_AUDIT_ACTION.get(decision_status, "update")
    payload = {"decision_status": decision_status, **(meta or {})}
    audit_submission(user_id, action, entity_type, submission_id, meta=payload)


def audit_politique(user_id, action, politique_id, *, meta=None):
    write_audit_log(user_id, action, "politique_publique", politique_id, meta or {})


def audit_notification(user_id, action, notification_id, *, meta=None):
    write_audit_log(user_id, action, "notification", notification_id, meta or {})
