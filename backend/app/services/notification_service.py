"""Notifications temps réel — validateurs du même département que le créateur."""

from __future__ import annotations

from datetime import datetime, timezone

from app.extensions import db, socketio
from app.models import Department, Notification, Role, RoleName, User
from app.security.rbac import is_admin
from app.services.audit_service import audit_notification

# entity_type → (phase path segment, URL activity segment, préfixe publicId, label)
# Pour obs:indicateur, phase/segment sont ignorés (lien custom).
_ENTITY_META: dict[str, tuple[str, str, str, str]] = {
    "phase1:interdependances": ("phase1", "interdependances", "INT", "Interdépendances"),
    "phase1:parties-prenantes": ("phase1", "parties-prenantes", "PP", "Parties prenantes"),
    "phase1:risques": ("phase1", "risques", "RSK", "Risques"),
    "phase1:validation-cadrage": ("phase1", "validation", "VCD", "Validation cadrage"),
    "phase1:problematiques": ("phase1", "problematiques-et-objectifs", "OBJ", "Problématiques"),
    "phase2:evaluation-note": ("phase2", "evaluation-note", "EVN", "Évaluation ex ante"),
    "phase2:formalisation-ex-ante": ("phase2", "formalisation-ex-ante", "FRM", "Formalisation"),
    "phase3:checklist-adoption": ("phase3", "checklist-adoption", "CHK", "Checklist adoption"),
    "obs:indicateur": ("obs", "indicateur", "IND", "Indicateur politique"),
}


def _user_room(user_id: int) -> str:
    return f"user_{user_id}"


def _now():
    return datetime.now(timezone.utc)


def entity_type_phase1(activity_type: str) -> str:
    return f"phase1:{activity_type}"


def entity_type_phase2(kind: str) -> str:
    return f"phase2:{kind}"


def entity_type_phase3_checklist() -> str:
    return "phase3:checklist-adoption"


def entity_type_obs_indicateur() -> str:
    return "obs:indicateur"


def public_id_for(entity_type: str, submission_id: int) -> str:
    meta = _ENTITY_META.get(entity_type)
    if not meta:
        return str(submission_id)
    return f"{meta[2]}-{submission_id}"


def notification_link_path(entity_type: str, submission_id: int) -> str | None:
    meta = _ENTITY_META.get(entity_type)
    if not meta:
        return None
    if entity_type == "obs:indicateur":
        return f"/ims/observatoire/politiques/{submission_id}"
    phase, segment, prefix, _ = meta
    return f"/ims/cncpp/{phase}/{segment}/{prefix}-{submission_id}"


def notification_object_label_fr(entity_type: str, entity_id: int) -> str:
    meta = _ENTITY_META.get(entity_type)
    label = meta[3] if meta else "Saisie"
    return f"{label} — {public_id_for(entity_type, entity_id)}"


def can_receive_notifications(user: User) -> bool:
    role = getattr(user, "role", None)
    if not role:
        return False
    return role.name in (
        RoleName.ADMIN.value,
        RoleName.VALIDATOR.value,
        RoleName.CREATOR.value,
    )


def notification_visible_for_recipient(user: User, _n: Notification) -> bool:
    return can_receive_notifications(user)


def _validators_in_department(department_id: int) -> list[User]:
    return (
        User.query.join(Role, User.role_id == Role.id)
        .filter(
            User.department_id == department_id,
            User.is_active.is_(True),
            Role.name == RoleName.VALIDATOR.value,
        )
        .all()
    )


def _active_admins() -> list[User]:
    return (
        User.query.join(Role, User.role_id == Role.id)
        .filter(User.is_active.is_(True), Role.name == RoleName.ADMIN.value)
        .all()
    )


def _validator_notifications_base_query(*, include_resolved: bool):
    """Notifications adressées à des comptes VALIDATOR (vue agrégée admin)."""
    q = (
        Notification.query.join(User, Notification.recipient_id == User.id)
        .join(Role, User.role_id == Role.id)
        .filter(Role.name == RoleName.VALIDATOR.value)
    )
    if not include_resolved:
        q = q.filter(Notification.is_resolved.is_(False))
    return q.order_by(Notification.id.desc())


def _admin_notifications_query(*, include_resolved: bool, admin_user_id: int | None = None):
    """Vue admin : uniquement ses notifications (ex. indicateur accepté → à publier)."""
    q = Notification.query
    if admin_user_id is not None:
        q = q.filter(Notification.recipient_id == admin_user_id)
    else:
        q = (
            q.join(User, Notification.recipient_id == User.id)
            .join(Role, User.role_id == Role.id)
            .filter(Role.name == RoleName.ADMIN.value)
        )
    if not include_resolved:
        q = q.filter(Notification.is_resolved.is_(False))
    return q.order_by(Notification.id.desc())


def notifications_list_query(user: User, *, include_resolved: bool):
    if is_admin(user):
        return _admin_notifications_query(
            include_resolved=include_resolved, admin_user_id=user.id
        )
    q = Notification.query.filter_by(recipient_id=user.id)
    if not include_resolved:
        q = q.filter_by(is_resolved=False)
    return q.order_by(Notification.id.desc())


def notification_for_actor(user: User, notif_id: int) -> Notification | None:
    if is_admin(user):
        return (
            _admin_notifications_query(include_resolved=True, admin_user_id=user.id)
            .filter(Notification.id == notif_id)
            .first()
        )
    return Notification.query.filter_by(id=notif_id, recipient_id=user.id).first()


def unread_notifications_for_actor(user: User) -> list[Notification]:
    if is_admin(user):
        return (
            _admin_notifications_query(include_resolved=False, admin_user_id=user.id)
            .filter(Notification.is_read.is_(False))
            .all()
        )
    return Notification.query.filter_by(
        recipient_id=user.id, is_read=False, is_resolved=False
    ).all()


def serialize_notification(n: Notification, viewer: User | None = None) -> dict:
    actor = getattr(n, "actor", None)
    if actor is None and n.actor_user_id:
        actor = User.query.get(n.actor_user_id)
    actor_name = None
    if actor:
        actor_name = (actor.full_name or actor.username or "").strip() or None
    dept = Department.query.get(n.department_id) if n.department_id else None
    data = {
        "id": n.id,
        "department_id": n.department_id,
        "department_name": dept.name if dept else None,
        "department_abbr": dept.abbr if dept else None,
        "entity_type": n.entity_type,
        "entity_id": n.entity_id,
        "public_id": public_id_for(n.entity_type, n.entity_id),
        "link_path": notification_link_path(n.entity_type, n.entity_id),
        "object_label": notification_object_label_fr(n.entity_type, n.entity_id),
        "message": n.message,
        "is_read": n.is_read,
        "is_resolved": n.is_resolved,
        "created_at": n.created_at.isoformat() if n.created_at else None,
        "actor_user_id": n.actor_user_id,
        "actor_full_name": actor_name,
        "actor_username": actor.username if actor else None,
    }
    if viewer and is_admin(viewer):
        recipient = User.query.get(n.recipient_id)
        data.update(
            {
                "recipient_id": n.recipient_id,
                "recipient_username": recipient.username if recipient else None,
                "recipient_full_name": recipient.full_name if recipient else None,
            }
        )
    return data


def _emit_new(n: Notification) -> None:
    """N'envoie qu'au destinataire — l'admin ne voit pas les notifs validateur/créateur."""
    socketio.emit(
        "new_notification",
        serialize_notification(n),
        room=_user_room(n.recipient_id),
    )


def _emit_resolved(n: Notification) -> None:
    payload = {"id": n.id, "is_resolved": True}
    socketio.emit("notification_resolved", payload, room=_user_room(n.recipient_id))


def notify_validators_pending_review(
    *,
    creator: User,
    department_id: int,
    entity_type: str,
    entity_id: int,
    creator_display: str | None = None,
    detail_suffix: str | None = None,
) -> None:
    """Création / soumission en revue → notifie les validateurs du même département."""
    meta = _ENTITY_META.get(entity_type)
    if not meta:
        return
    label = meta[3]
    pub = public_id_for(entity_type, entity_id)
    who = (creator_display or creator.full_name or creator.username or "Un créateur").strip()
    message = f"{label} {pub} — en attente de validation ({who})."
    if detail_suffix and str(detail_suffix).strip():
        message = f"{message} {str(detail_suffix).strip()}"

    for validator in _validators_in_department(department_id):
        if validator.id == creator.id:
            continue
        existing = Notification.query.filter_by(
            recipient_id=validator.id,
            entity_type=entity_type,
            entity_id=entity_id,
            is_resolved=False,
        ).first()
        if existing:
            # Rafraîchir (ex. nouvelle section de la note de cadrage) pour re-alerter
            existing.message = message[:255]
            existing.is_read = False
            existing.actor_user_id = creator.id
            db.session.flush()
            _emit_new(existing)
            continue
        n = Notification(
            recipient_id=validator.id,
            actor_user_id=creator.id,
            department_id=department_id,
            entity_type=entity_type,
            entity_id=entity_id,
            message=message[:255],
            is_read=False,
            is_resolved=False,
            resolved_at=None,
        )
        db.session.add(n)
        db.session.flush()
        audit_notification(
            creator.id,
            "notification_created",
            n.id,
            meta={
                "entity_type": entity_type,
                "entity_id": entity_id,
                "recipient_id": validator.id,
            },
        )
        _emit_new(n)
    db.session.commit()


def resolve_pending_notifications(
    entity_type: str, entity_id: int, *, actor_user_id: int | None = None
) -> None:
    """Validation ou rejet → retire les notifications ouvertes liées à cette saisie."""
    rows = Notification.query.filter_by(
        entity_type=entity_type,
        entity_id=entity_id,
        is_resolved=False,
    ).all()
    if not rows:
        return
    now = _now()
    for n in rows:
        n.is_resolved = True
        n.resolved_at = now
        if actor_user_id is not None:
            audit_notification(
                actor_user_id,
                "notification_resolved",
                n.id,
                meta={"entity_type": entity_type, "entity_id": entity_id},
            )
        _emit_resolved(n)
    db.session.commit()


def resolve_pending_notifications_for_recipient(
    entity_type: str,
    entity_id: int,
    recipient_id: int,
    *,
    actor_user_id: int | None = None,
) -> None:
    """Retire les notifications ouvertes d'un destinataire pour cette saisie (ex. créateur qui corrige)."""
    rows = Notification.query.filter_by(
        entity_type=entity_type,
        entity_id=entity_id,
        recipient_id=recipient_id,
        is_resolved=False,
    ).all()
    if not rows:
        return
    now = _now()
    for n in rows:
        n.is_resolved = True
        n.resolved_at = now
        if actor_user_id is not None:
            audit_notification(
                actor_user_id,
                "notification_resolved",
                n.id,
                meta={
                    "entity_type": entity_type,
                    "entity_id": entity_id,
                    "recipient_id": recipient_id,
                },
            )
        _emit_resolved(n)
    db.session.commit()


def _create_notification(
    *,
    recipient_id: int,
    department_id: int | None,
    entity_type: str,
    entity_id: int,
    message: str,
    actor_user_id: int | None = None,
) -> Notification | None:
    existing = Notification.query.filter_by(
        recipient_id=recipient_id,
        entity_type=entity_type,
        entity_id=entity_id,
        is_resolved=False,
    ).first()
    if existing:
        existing.message = message[:255]
        if actor_user_id is not None:
            existing.actor_user_id = actor_user_id
        db.session.flush()
        _emit_new(existing)
        return existing
    n = Notification(
        recipient_id=recipient_id,
        actor_user_id=actor_user_id,
        department_id=department_id,
        entity_type=entity_type,
        entity_id=entity_id,
        message=message[:255],
        is_read=False,
        is_resolved=False,
        resolved_at=None,
    )
    db.session.add(n)
    db.session.flush()
    if actor_user_id is not None:
        audit_notification(
            actor_user_id,
            "notification_created",
            n.id,
            meta={
                "entity_type": entity_type,
                "entity_id": entity_id,
                "recipient_id": recipient_id,
            },
        )
    _emit_new(n)
    return n


def notify_creator_indicator_decision(
    *,
    creator_id: int,
    department_id: int | None,
    entity_id: int,
    approved: bool,
    actor: User,
    reason: str | None = None,
) -> None:
    """Décision validateur → notifie le créateur (rejet avec motif ou acceptation)."""
    notify_creator_submission_decision(
        creator_id=creator_id,
        department_id=department_id,
        entity_type=entity_type_obs_indicateur(),
        entity_id=entity_id,
        approved=approved,
        actor=actor,
        reason=reason,
        activity_label="Indicateur",
        awaiting_publish=approved,
    )


def notify_admins_indicator_ready_to_publish(
    *,
    entity_id: int,
    department_id: int | None,
    actor: User,
    title: str | None = None,
) -> None:
    """Validateur a accepté → notifie uniquement les admins pour publication portail."""
    label = (title or "").strip()
    suffix = f" « {label} »" if label else ""
    notify_admins_submission_ready_to_publish(
        entity_type=entity_type_obs_indicateur(),
        entity_id=entity_id,
        department_id=department_id,
        actor=actor,
        activity_label=f"Indicateur{suffix}",
    )


def notify_creator_submission_decision(
    *,
    creator_id: int,
    department_id: int | None,
    entity_type: str,
    entity_id: int,
    approved: bool,
    actor: User,
    reason: str | None = None,
    activity_label: str = "Saisie",
    awaiting_publish: bool = False,
) -> None:
    """Décision validateur → notifie le créateur (rejet avec motif ou acceptation)."""
    pub = public_id_for(entity_type, entity_id)
    label = (activity_label or "Saisie").strip()
    if approved:
        if awaiting_publish:
            message = f"{label} {pub} accepté — en attente de publication admin."
        else:
            message = f"{label} {pub} accepté."
    else:
        motif = (reason or "").strip()
        message = (
            f"{label} {pub} rejeté. Motif : {motif}"
            if motif
            else f"{label} {pub} rejeté."
        )
    _create_notification(
        recipient_id=creator_id,
        department_id=department_id,
        entity_type=entity_type,
        entity_id=entity_id,
        message=message,
        actor_user_id=actor.id,
    )
    db.session.commit()


def notify_admins_submission_ready_to_publish(
    *,
    entity_type: str,
    entity_id: int,
    department_id: int | None,
    actor: User,
    activity_label: str = "Saisie",
) -> None:
    """Validateur a accepté → notifie les admins pour publication sur les outils publics."""
    pub = public_id_for(entity_type, entity_id)
    label = (activity_label or "Saisie").strip()
    message = (
        f"{label} {pub} accepté par le validateur — "
        f"publiez-le (ou non) sur la plateforme publique (outils d'évaluation)."
    )
    for admin in _active_admins():
        _create_notification(
            recipient_id=admin.id,
            department_id=department_id,
            entity_type=entity_type,
            entity_id=entity_id,
            message=message,
            actor_user_id=actor.id,
        )
    db.session.commit()
