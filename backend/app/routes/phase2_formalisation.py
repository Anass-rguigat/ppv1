"""API Phase 2 — formalisation ex ante (questionnaire priorisation des options)."""

from __future__ import annotations

import re
from copy import deepcopy
from datetime import datetime, timezone

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app.extensions import db
from app.models import FormalisationSubmission, PolitiquePublique
from app.routes.phase1_cadrage import (
    Phase1CreateSchema,
    Phase1DecisionSchema,
    _append_history,
    _fetch_submission_with_politique,
    _phase1_politique_unchanged,
    _politique_snapshot,
    _payload_for_response,
    _title_from_politique_row,
)
from app.security.decorators import current_user, reject_if_actor_blocked, role_required
from app.security.rbac import (
    apply_submission_list_scope,
    assert_politique_link_allowed,
    can_create_submission,
    can_decide_submission,
    can_delete_submission,
    can_restore_submission,
    can_view_archive_list,
    can_write_submission,
    forbidden,
    is_admin,
    submission_for_actor,
)
from app.services.formalisation_payload import (
    FORMALISATION_CREATED_SUMMARY,
    contenu_is_complete,
    copy_payload,
    diff_contenu,
    ensure_created_history,
    has_created_history_entry,
    merge_body,
    normalize_contenu,
    sanitize_contenu,
)
from app.services.notification_service import (
    entity_type_phase2,
    notify_validators_pending_review,
)
from app.services.cncpp_submission_workflow import (
    decide_submission,
    on_submission_content_saved,
    workflow_fields,
)
from app.services.audit_service import (
    audit_submission,
    audit_submission_action_for_save,
    audit_submission_decision,
    submission_audit_meta,
)
from app.services.submission_payload_persist import persist_submission_payload

phase2_formalisation_bp = Blueprint("phase2_formalisation", __name__, url_prefix="/api/phase2")

ACTIVITY_TYPE = "formalisation-ex-ante"
PUBLIC_PREFIX = "FRM"
AUDIT_ENTITY_TYPE = entity_type_phase2(ACTIVITY_TYPE)
Model = FormalisationSubmission


def _now():
    return datetime.now(timezone.utc)


def _public_id(pk: int) -> str:
    return f"{PUBLIC_PREFIX}-{pk}"


def _parse_submission_id(raw) -> int:
    if raw is None:
        raise ValueError("missing id")
    s = str(raw).strip()
    if s.isdigit():
        return int(s)
    m = re.match(rf"^{PUBLIC_PREFIX}-(\d+)$", s, re.I)
    if m:
        return int(m.group(1))
    raise ValueError("invalid id")


def _list_title(sub) -> str:
    pid = getattr(sub, "politique_publique_id", None)
    if pid:
        pol = PolitiquePublique.query.filter_by(id=pid).first()
        if pol is not None:
            t = _title_from_politique_row(pol)
            if t:
                return t
            rt = str(getattr(pol, "referentiel_title", None) or "").strip()
            if rt:
                return rt
    return "—"


def _serialize_list_item(sub) -> dict:
    u = getattr(sub, "user", None)
    d = getattr(sub, "department", None)
    return {
        "id": sub.id,
        "publicId": _public_id(sub.id),
        "activity_type": ACTIVITY_TYPE,
        "author": u.full_name or u.username if u else "—",
        "department": d.name if d else "—",
        "status": sub.status,
        "title": _list_title(sub),
        "created_at": sub.created_at.isoformat() if sub.created_at else None,
        "updated_at": sub.updated_at.isoformat() if sub.updated_at else None,
        "deleted_at": sub.deleted_at.isoformat() if sub.deleted_at else None,
    }


def _heal_missing_created_history(sub) -> None:
    """Répare les anciennes fiches sans événement « création » dans le JSON."""
    author = getattr(sub, "user", None)
    if author is None:
        return
    payload = copy_payload(sub)
    if has_created_history_entry(payload):
        return
    ensure_created_history(payload, author, sub)
    persist_submission_payload(sub, payload)
    db.session.commit()


def _serialize_detail(sub) -> dict:
    base = _serialize_list_item(sub)
    base["payload"] = _payload_for_response(sub)
    pid = getattr(sub, "politique_publique_id", None)
    base["politique_publique_id"] = pid
    pol_row = getattr(sub, "ref_politique_publique", None)
    base["politique"] = _politique_snapshot(pid, pol=pol_row)
    base["is_archived"] = sub.deleted_at is not None
    base.update(workflow_fields(sub))
    return base


# Prévol CORS explicite (évite 404 si plusieurs workers / OPTIONS non auto-généré).
@phase2_formalisation_bp.route("/formalisation-ex-ante", methods=["OPTIONS"])
def formalisation_ex_ante_collection_options():
    return "", 204


@phase2_formalisation_bp.route("/formalisation-ex-ante/<submission_id>", methods=["OPTIONS"])
def formalisation_ex_ante_item_options(submission_id):
    return "", 204


@phase2_formalisation_bp.route("/formalisation-ex-ante/<submission_id>/decision", methods=["OPTIONS"])
def formalisation_ex_ante_decision_options(submission_id):
    return "", 204


@phase2_formalisation_bp.route("/formalisation-ex-ante/<submission_id>/restore", methods=["OPTIONS"])
def formalisation_ex_ante_restore_options(submission_id):
    return "", 204


@phase2_formalisation_bp.get("/formalisation-ex-ante")
@jwt_required()
@role_required()
def list_formalisation_ex_ante():
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    archived = request.args.get("archived", "0").lower() in ("1", "true", "yes")
    if archived and not can_view_archive_list(user):
        return forbidden("Les créateurs ne peuvent pas consulter les archives.")
    if archived:
        q = Model.query.filter(Model.deleted_at.isnot(None))
    else:
        q = Model.query.filter(Model.deleted_at.is_(None))
    q = apply_submission_list_scope(q, user, Model)
    q = q.order_by(Model.created_at.desc())
    items = [_serialize_list_item(s) for s in q.all()]
    return jsonify({"items": items})


@phase2_formalisation_bp.post("/formalisation-ex-ante")
@jwt_required()
@role_required()
def create_formalisation_ex_ante():
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if not can_create_submission(user):
        return forbidden("Seuls les créateurs peuvent soumettre des saisies.")
    schema = Phase1CreateSchema()
    try:
        body = schema.load(request.get_json(force=True, silent=True) or {})
    except Exception as err:
        return jsonify({"error": "Validation failed", "details": str(err)}), 400

    pid = body.pop("politiquePubliqueId", None)
    if pid is None:
        return jsonify({"error": "politiquePubliqueId requis"}), 400
    link_err = assert_politique_link_allowed(user, pid)
    if link_err:
        return link_err
    payload = merge_body(body)
    payload.pop("policyMeta", None)
    if not contenu_is_complete(payload.get("contenu")):
        return jsonify(
            {
                "error": "Questionnaire incomplet : répondez Oui ou Non à chaque question.",
            }
        ), 400
    _append_history(payload, "created", user, FORMALISATION_CREATED_SUMMARY)
    initial_status = "validated" if is_admin(user) else "in_review"
    sub = Model(
        politique_publique_id=pid,
        user_id=user.id,
        department_id=user.department_id,
        status=initial_status,
        deleted_at=None,
        payload=deepcopy(payload),
    )
    db.session.add(sub)
    db.session.flush()
    persist_submission_payload(sub, payload)
    audit_submission(
        user.id,
        audit_submission_action_for_save(
            is_create=True, initial_or_previous_status=initial_status
        ),
        AUDIT_ENTITY_TYPE,
        sub.id,
        meta=submission_audit_meta(sub, activity_type=ACTIVITY_TYPE),
    )
    db.session.commit()
    if initial_status == "in_review":
        notify_validators_pending_review(
            creator=user,
            department_id=sub.department_id,
            entity_type=AUDIT_ENTITY_TYPE,
            entity_id=sub.id,
        )
    sub = _fetch_submission_with_politique(Model, sub.id)
    return jsonify(_serialize_detail(sub)), 201


@phase2_formalisation_bp.get("/formalisation-ex-ante/<submission_id>")
@jwt_required()
@role_required()
def get_formalisation_ex_ante(submission_id):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    try:
        sid = _parse_submission_id(submission_id)
    except ValueError:
        return jsonify({"error": "Identifiant invalide"}), 400
    if submission_for_actor(user, Model, sid) is None:
        return jsonify({"error": "Introuvable"}), 404
    sub = _fetch_submission_with_politique(Model, sid)
    db.session.refresh(sub)
    _heal_missing_created_history(sub)
    db.session.refresh(sub)
    return jsonify(_serialize_detail(sub))


@phase2_formalisation_bp.patch("/formalisation-ex-ante/<submission_id>")
@jwt_required()
@role_required()
def update_formalisation_ex_ante(submission_id):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    try:
        sid = _parse_submission_id(submission_id)
    except ValueError:
        return jsonify({"error": "Identifiant invalide"}), 400
    sub = submission_for_actor(user, Model, sid)
    if not sub:
        return jsonify({"error": "Introuvable"}), 404
    if sub.deleted_at is not None:
        return jsonify({"error": "Soumission supprimée"}), 410
    if not can_write_submission(user, sub):
        return forbidden()

    schema = Phase1CreateSchema()
    try:
        body = schema.load(request.get_json(force=True, silent=True) or {})
    except Exception as err:
        return jsonify({"error": "Validation failed", "details": str(err)}), 400

    pid = body.pop("politiquePubliqueId", None)
    link_err = assert_politique_link_allowed(user, pid)
    if link_err:
        return link_err
    next_payload = merge_body(body)
    next_payload.pop("policyMeta", None)
    existing = copy_payload(sub)
    next_payload["history"] = list(existing.get("history") or [])
    ensure_created_history(next_payload, user, sub)

    effective_pid = pid if pid is not None else sub.politique_publique_id

    old_blk = (sub.payload or {}).get("contenu")
    new_blk = next_payload.get("contenu")
    old_blk = sanitize_contenu(old_blk if isinstance(old_blk, dict) else {})
    new_blk = sanitize_contenu(new_blk if isinstance(new_blk, dict) else {})

    if normalize_contenu(old_blk) == normalize_contenu(new_blk) and _phase1_politique_unchanged(
        effective_pid, sub.politique_publique_id
    ):
        return jsonify(_serialize_detail(sub)), 200

    if not contenu_is_complete(new_blk):
        return jsonify(
            {
                "error": "Questionnaire incomplet : répondez Oui ou Non à chaque question.",
            }
        ), 400

    changes = []
    if old_blk != new_blk:
        changes.extend(diff_contenu(old_blk, new_blk))
    next_payload["contenu"] = sanitize_contenu(new_blk)
    if changes:
        _append_history(
            next_payload,
            "updated",
            user,
            f"Mise à jour ({len(changes)} changement(s)).",
            changes=changes,
        )
    persist_submission_payload(sub, next_payload)
    if pid is not None:
        sub.politique_publique_id = pid
    elif sub.politique_publique_id is None:
        return jsonify({"error": "politiquePubliqueId requis"}), 400
    sub.updated_at = _now()
    was_rejected = sub.status == "rejected"
    on_submission_content_saved(sub, user, entity_type=AUDIT_ENTITY_TYPE)
    audit_submission(
        user.id,
        audit_submission_action_for_save(
            is_create=False,
            reopened_after_rejection=was_rejected and sub.status == "in_review",
        ),
        AUDIT_ENTITY_TYPE,
        sid,
        meta=submission_audit_meta(sub, activity_type=ACTIVITY_TYPE),
    )
    db.session.commit()
    sub = _fetch_submission_with_politique(Model, sid)
    return jsonify(_serialize_detail(sub))


@phase2_formalisation_bp.post("/formalisation-ex-ante/<submission_id>/decision")
@jwt_required()
@role_required()
def decision_formalisation_ex_ante(submission_id):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    try:
        sid = _parse_submission_id(submission_id)
    except ValueError:
        return jsonify({"error": "Identifiant invalide"}), 400
    sub = submission_for_actor(user, Model, sid)
    if not sub:
        return jsonify({"error": "Introuvable"}), 404
    if sub.deleted_at is not None:
        return jsonify({"error": "Soumission supprimée"}), 410

    schema = Phase1DecisionSchema()
    try:
        data = schema.load(request.get_json(force=True, silent=True) or {})
    except Exception as err:
        return jsonify({"error": "Validation failed", "details": str(err)}), 400

    status = data["status"]
    reason = data.get("rejection_reason") or data.get("reason")
    err = decide_submission(
        sub,
        user,
        status=status,
        rejection_reason=reason,
        entity_type=AUDIT_ENTITY_TYPE,
        activity_type=ACTIVITY_TYPE,
        activity_label="Formalisation ex ante",
    )
    if err:
        return err
    sub.updated_at = _now()
    audit_submission_decision(
        user.id,
        AUDIT_ENTITY_TYPE,
        sid,
        status,
        meta=submission_audit_meta(
            sub,
            activity_type=ACTIVITY_TYPE,
            rejection_reason=sub.rejection_reason,
        ),
    )
    db.session.commit()
    sub = _fetch_submission_with_politique(Model, sid)
    return jsonify(_serialize_detail(sub))


@phase2_formalisation_bp.delete("/formalisation-ex-ante/<submission_id>")
@jwt_required()
@role_required()
def soft_delete_formalisation_ex_ante(submission_id):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    try:
        sid = _parse_submission_id(submission_id)
    except ValueError:
        return jsonify({"error": "Identifiant invalide"}), 400
    sub = submission_for_actor(user, Model, sid)
    if not sub:
        return jsonify({"error": "Introuvable"}), 404
    if not can_delete_submission(user, sub):
        return forbidden("Seul l'administrateur peut supprimer une saisie.")
    if sub.deleted_at is not None:
        sub = _fetch_submission_with_politique(Model, sid)
        return jsonify(_serialize_detail(sub)), 200
    payload = copy_payload(sub)
    _append_history(payload, "deleted", user, "Formalisation supprimée.")
    persist_submission_payload(sub, payload)
    sub.deleted_at = _now()
    sub.updated_at = _now()
    audit_submission(
        user.id,
        "archive",
        AUDIT_ENTITY_TYPE,
        sid,
        meta=submission_audit_meta(sub, activity_type=ACTIVITY_TYPE),
    )
    db.session.commit()
    sub = _fetch_submission_with_politique(Model, sid)
    return jsonify(_serialize_detail(sub))


@phase2_formalisation_bp.post("/formalisation-ex-ante/<submission_id>/restore")
@jwt_required()
@role_required()
def restore_formalisation_ex_ante(submission_id):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    try:
        sid = _parse_submission_id(submission_id)
    except ValueError:
        return jsonify({"error": "Identifiant invalide"}), 400
    sub = submission_for_actor(user, Model, sid)
    if not sub:
        return jsonify({"error": "Introuvable"}), 404
    if not can_restore_submission(user, sub):
        return forbidden()
    if sub.deleted_at is None:
        sub = _fetch_submission_with_politique(Model, sid)
        return jsonify(_serialize_detail(sub)), 200
    payload = copy_payload(sub)
    _append_history(payload, "restored", user, "Formalisation restaurée.")
    persist_submission_payload(sub, payload)
    sub.deleted_at = None
    sub.updated_at = _now()
    audit_submission(
        user.id,
        "restore",
        AUDIT_ENTITY_TYPE,
        sid,
        meta=submission_audit_meta(sub, activity_type=ACTIVITY_TYPE),
    )
    db.session.commit()
    sub = _fetch_submission_with_politique(Model, sid)
    return jsonify(_serialize_detail(sub))
