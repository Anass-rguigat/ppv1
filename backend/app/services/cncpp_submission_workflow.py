"""Workflow CNCPP — acceptation / rejet / republication / publication (INT/PP/RSK)."""

from __future__ import annotations

from copy import deepcopy
from datetime import datetime, timezone
from uuid import uuid4

from flask import jsonify
from sqlalchemy.orm.attributes import flag_modified

from app.security.rbac import (
    can_decide_submission,
    can_publish_cncpp_submission,
    can_write_submission,
    forbidden,
    is_admin,
    is_creator,
)
from app.services.notification_service import (
    notify_admins_submission_ready_to_publish,
    notify_creator_submission_decision,
    notify_validators_pending_review,
    resolve_pending_notifications,
    resolve_pending_notifications_for_recipient,
)

STATUS_IN_REVIEW = "in_review"
STATUS_REJECTED = "rejected"
STATUS_VALIDATED = "validated"
STATUS_PUBLISHED = "published"

# Sections de la note de validation-cadrage (verrouillage indépendant)
VCD_CHAMP_APPLICATION_KEYS = (
    "champApplication",
    "champSecteursTerritoiresPopulations",
    "champElementsExclus",
)
VCD_GOUVERNANCE_KEYS = (
    "pilotage",
    "coordination",
    "acteursAssocies",
    "budgetPrevisionnel",
)
VCD_SECTION_KEY_GROUPS = (VCD_CHAMP_APPLICATION_KEYS, VCD_GOUVERNANCE_KEYS)

# Outils visibles sur le portail public → notification admin + publish
PUBLISHABLE_ACTIVITY_TYPES = frozenset(
    {
        "interdependances",
        "parties-prenantes",
        "risques",
    }
)


def _utcnow():
    return datetime.now(timezone.utc)


def is_publishable_activity(activity_type: str) -> bool:
    return activity_type in PUBLISHABLE_ACTIVITY_TYPES


def creator_may_write_status(status: str) -> bool:
    """Après enregistrement, le créateur ne peut modifier que si rejeté."""
    return status == STATUS_REJECTED


def _first_note_from_payload(payload: dict | None) -> dict:
    if not isinstance(payload, dict):
        return {}
    rows = payload.get("notesCadrage")
    if isinstance(rows, list) and rows and isinstance(rows[0], dict):
        return rows[0]
    note = payload.get("noteCadrage")
    return note if isinstance(note, dict) else {}


def _section_empty(note: dict, keys: tuple[str, ...]) -> bool:
    return all(not str(note.get(k) or "").strip() for k in keys)


def validation_cadrage_first_fill_allowed(old_payload: dict | None, new_payload: dict | None) -> bool:
    """
    Autorise un PATCH créateur sur VCD in_review si :
    - les sections déjà remplies ne changent pas
    - seules des sections encore vides sont complétées
    """
    old_note = _first_note_from_payload(old_payload)
    new_note = _first_note_from_payload(new_payload)
    if not new_note:
        return False
    for keys in VCD_SECTION_KEY_GROUPS:
        if _section_empty(old_note, keys):
            continue
        for k in keys:
            if str(old_note.get(k) or "").strip() != str(new_note.get(k) or "").strip():
                return False
    return True


def validation_cadrage_newly_filled_sections(
    old_payload: dict | None, new_payload: dict | None
) -> list[str]:
    """Noms des sections VCD qui passent de vide → renseigné."""
    old_note = _first_note_from_payload(old_payload)
    new_note = _first_note_from_payload(new_payload)
    labels = {
        VCD_CHAMP_APPLICATION_KEYS: "Champ d'application",
        VCD_GOUVERNANCE_KEYS: "Mise en œuvre et gouvernance",
    }
    filled: list[str] = []
    for keys, label in labels.items():
        if _section_empty(old_note, keys) and not _section_empty(new_note, keys):
            filled.append(label)
    return filled


def notify_validators_after_vcd_section_fill(sub, actor, *, entity_type: str, section_labels: list[str]):
    """Après premier remplissage d'une section : re-notifie les validateurs (même dept)."""
    if not section_labels:
        return
    if not (is_creator(actor) and getattr(sub, "status", None) == STATUS_IN_REVIEW):
        return
    if not sub.department_id:
        return
    notify_validators_pending_review(
        creator=actor,
        department_id=sub.department_id,
        entity_type=entity_type,
        entity_id=sub.id,
        creator_display=actor.full_name or actor.username,
        detail_suffix=f"Section(s) ajoutée(s) : {', '.join(section_labels)}.",
    )


def creator_may_patch_validation_cadrage(sub, new_payload: dict | None) -> bool:
    """Créateur : rejet → OK ; in_review → uniquement premier remplissage de sections vides."""
    if getattr(sub, "status", None) == STATUS_REJECTED:
        return True
    if getattr(sub, "status", None) != STATUS_IN_REVIEW:
        return False
    return validation_cadrage_first_fill_allowed(getattr(sub, "payload", None), new_payload)


def append_history(payload: dict, action: str, user, message: str, *, changes=None) -> dict:
    """Même format que phase1 `_append_history` (timeline détail)."""
    next_payload = deepcopy(payload or {})
    hist = list(next_payload.get("history") or [])
    dept = getattr(user, "department", None)
    dept_name = dept.name if dept else "—"
    entry = {
        "id": f"H-{uuid4().hex[:10]}",
        "action": action,
        "actor": getattr(user, "full_name", None) or getattr(user, "username", None) or "—",
        "actorDept": dept_name,
        "timestamp": _utcnow().strftime("%d/%m/%Y, %H:%M"),
        "summary": message,
    }
    if changes:
        entry["changes"] = changes
    hist.append(entry)
    next_payload["history"] = hist
    return next_payload


def assert_creator_write_allowed(sub, actor):
    """Retourne une réponse Flask d'erreur, sinon None."""
    if is_admin(actor):
        return None
    if not can_write_submission(actor, sub):
        return forbidden()
    if is_creator(actor) and not creator_may_write_status(sub.status):
        return jsonify(
            {
                "error": "Cette saisie ne peut plus être modifiée. "
                "Elle est consultable en détail uniquement."
            }
        ), 403
    return None


def on_submission_content_saved(sub, actor, *, entity_type: str):
    """Après correction d'un rejet → repasse en revue et notifie les validateurs."""
    if not (is_creator(actor) and sub.status == STATUS_REJECTED):
        return None
    sub.status = STATUS_IN_REVIEW
    sub.rejection_reason = None
    resolve_pending_notifications_for_recipient(
        entity_type,
        sub.id,
        actor.id,
        actor_user_id=actor.id,
    )
    if sub.department_id:
        notify_validators_pending_review(
            creator=actor,
            department_id=sub.department_id,
            entity_type=entity_type,
            entity_id=sub.id,
            creator_display=actor.full_name or actor.username,
        )
    return None


def decide_submission(
    sub,
    actor,
    *,
    status: str,
    rejection_reason: str | None,
    entity_type: str,
    activity_type: str,
    activity_label: str,
):
    """Validateur / admin : validated | rejected (uniquement si en revue)."""
    if not can_decide_submission(actor, sub):
        return forbidden("Seuls les validateurs peuvent valider ou rejeter une saisie.")
    if sub.status != STATUS_IN_REVIEW:
        return jsonify({"error": "Cette saisie n'est pas en attente de décision."}), 400

    if status == STATUS_REJECTED:
        reason = (rejection_reason or "").strip()
        if not reason:
            return jsonify({"error": "Le motif de rejet est obligatoire."}), 400
        sub.status = STATUS_REJECTED
        sub.rejection_reason = reason
        payload = append_history(
            sub.payload or {},
            "rejected",
            actor,
            f"Saisie rejetée. Motif : {reason}",
        )
        sub.payload = payload
        flag_modified(sub, "payload")
        resolve_pending_notifications(entity_type, sub.id, actor_user_id=actor.id)
        if sub.user_id:
            notify_creator_submission_decision(
                creator_id=sub.user_id,
                department_id=sub.department_id,
                entity_type=entity_type,
                entity_id=sub.id,
                approved=False,
                reason=reason,
                actor=actor,
                activity_label=activity_label,
            )
        return None

    if status == STATUS_VALIDATED:
        sub.status = STATUS_VALIDATED
        sub.rejection_reason = None
        payload = append_history(sub.payload or {}, "validated", actor, "Saisie validée.")
        sub.payload = payload
        flag_modified(sub, "payload")
        resolve_pending_notifications(entity_type, sub.id, actor_user_id=actor.id)
        if sub.user_id:
            notify_creator_submission_decision(
                creator_id=sub.user_id,
                department_id=sub.department_id,
                entity_type=entity_type,
                entity_id=sub.id,
                approved=True,
                actor=actor,
                activity_label=activity_label,
                awaiting_publish=is_publishable_activity(activity_type),
            )
        if is_publishable_activity(activity_type):
            notify_admins_submission_ready_to_publish(
                entity_type=entity_type,
                entity_id=sub.id,
                department_id=sub.department_id,
                actor=actor,
                activity_label=activity_label,
            )
        return None

    return jsonify({"error": "Statut de décision invalide (validated|rejected)."}), 400


def publish_submission(
    sub,
    actor,
    *,
    publish: bool,
    entity_type: str,
    activity_type: str,
):
    """Admin : publier / dépublier INT / PP / RSK uniquement."""
    if not is_publishable_activity(activity_type):
        return jsonify(
            {"error": "La publication n'est disponible que pour interdépendances, "
             "parties prenantes et risques."}
        ), 400
    if not can_publish_cncpp_submission(actor, sub, activity_type):
        return forbidden()

    if publish:
        if sub.status not in (STATUS_VALIDATED, STATUS_PUBLISHED):
            return jsonify(
                {"error": "Seule une saisie validée peut être publiée sur le portail."}
            ), 400
        sub.status = STATUS_PUBLISHED
        sub.published_at = _utcnow()
        sub.published_by_user_id = actor.id
        sub.rejection_reason = None
        payload = append_history(
            sub.payload or {},
            "published",
            actor,
            "Publiée sur la plateforme publique.",
        )
        sub.payload = payload
        flag_modified(sub, "payload")
        resolve_pending_notifications(entity_type, sub.id, actor_user_id=actor.id)
        return None

    if sub.status != STATUS_PUBLISHED:
        return jsonify({"error": "Cette saisie n'est pas publiée."}), 400
    sub.status = STATUS_VALIDATED
    sub.published_at = None
    sub.published_by_user_id = None
    payload = append_history(
        sub.payload or {},
        "unpublished",
        actor,
        "Retirée de la plateforme publique.",
    )
    sub.payload = payload
    flag_modified(sub, "payload")
    return None


def workflow_fields(sub) -> dict:
    return {
        "rejection_reason": getattr(sub, "rejection_reason", None),
        "published_at": sub.published_at.isoformat()
        if getattr(sub, "published_at", None)
        else None,
        "published_by_user_id": getattr(sub, "published_by_user_id", None),
        "is_published": getattr(sub, "status", None) == STATUS_PUBLISHED,
    }
