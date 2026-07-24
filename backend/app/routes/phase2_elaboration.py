"""API Phase 2 — notes de politique publique (évaluation ex ante / élaboration)."""

from __future__ import annotations

import re
from copy import deepcopy
from datetime import datetime, timezone

from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from marshmallow import Schema, fields, validate

from app.extensions import db
from app.models import EvaluationNoteSubmission, PolitiquePublique, User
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
from app.services.evaluation_note_payload import (
    copy_payload,
    diff_contenu,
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

phase2_elaboration_bp = Blueprint("phase2_elaboration", __name__, url_prefix="/api/phase2")

ACTIVITY_TYPE = "evaluation-note"
PUBLIC_PREFIX = "EVN"
AUDIT_ENTITY_TYPE = entity_type_phase2(ACTIVITY_TYPE)
Model = EvaluationNoteSubmission

EVALUATION_NOTE_CONTENU_KEYS = frozenset(
    {
        "contexteGeneral",
        "objectifPrincipal",
        "problematique",
        "initiativesPrecedentes",
        "initiativesPrecedentesDetail",
        "defisContraintes",
        "consultationsRealisees",
        "consultationsRealiseesDetail",
        "orientationsInterventions",
        "appuyeesDonnees",
        "appuyeesDonneesCommentaires",
        "consultationsPerspectives",
        "consultationsPerspectivesDetail",
        "estimationCout",
        "estimationCoutCommentaires",
        "adaptationsJuridiques",
        "adaptationsJuridiquesCommentaires",
        "partiesPrenantes",
        "rolesActeursDefinis",
        "rolesActeursCommentaires",
        "etapesMiseEnOeuvre",
        "etapesMiseEnOeuvreDetail",
        "calendrierResponsabilites",
        "calendrierResponsabilitesDetail",
        "objectifsSuiviEval",
        "objectifsSuiviEvalCommentaires",
        "indicateursSuivi",
        "indicateursSuiviCommentaires",
        "mecanismeGouvernance",
        "mecanismeGouvernanceCommentaires",
        "jalonsCles",
        "jalonsClesCommentaires",
    }
)

EVALUATION_NOTE_FIELD_LABELS = {
    "contexteGeneral": "Résumé — Contexte général",
    "objectifPrincipal": "Résumé — Objectif principal",
    "problematique": "Analyse — Problématique",
    "initiativesPrecedentes": "Analyse — Initiatives précédentes",
    "initiativesPrecedentesDetail": "Analyse — Initiatives (détail)",
    "defisContraintes": "Analyse — Défis et contraintes",
    "consultationsRealisees": "Analyse — Consultations réalisées",
    "consultationsRealiseesDetail": "Analyse — Consultations (détail)",
    "orientationsInterventions": "Proposition — Orientations / interventions",
    "appuyeesDonnees": "Proposition — Appui données / hypothèses",
    "appuyeesDonneesCommentaires": "Proposition — Commentaires données",
    "consultationsPerspectives": "Proposition — Consultations et perspectives",
    "consultationsPerspectivesDetail": "Proposition — Consultations (détail)",
    "estimationCout": "Financement — Estimation du coût",
    "estimationCoutCommentaires": "Financement — Commentaires coût",
    "adaptationsJuridiques": "Financement — Adaptations juridiques",
    "adaptationsJuridiquesCommentaires": "Financement — Commentaires juridiques",
    "partiesPrenantes": "Parties prenantes — Principales parties",
    "rolesActeursDefinis": "Parties prenantes — Rôles définis",
    "rolesActeursCommentaires": "Parties prenantes — Commentaires rôles",
    "etapesMiseEnOeuvre": "Mise en œuvre — Étapes identifiées",
    "etapesMiseEnOeuvreDetail": "Mise en œuvre — Étapes (détail)",
    "calendrierResponsabilites": "Mise en œuvre — Calendrier / responsabilités",
    "calendrierResponsabilitesDetail": "Mise en œuvre — Calendrier (détail)",
    "objectifsSuiviEval": "Suivi-éval — Objectifs définis",
    "objectifsSuiviEvalCommentaires": "Suivi-éval — Commentaires objectifs",
    "indicateursSuivi": "Suivi-éval — Indicateurs / données",
    "indicateursSuiviCommentaires": "Suivi-éval — Commentaires indicateurs",
    "mecanismeGouvernance": "Suivi-éval — Mécanisme de gouvernance",
    "mecanismeGouvernanceCommentaires": "Suivi-éval — Commentaires gouvernance",
    "jalonsCles": "Suivi-éval — Jalons clés",
    "jalonsClesCommentaires": "Suivi-éval — Commentaires jalons",
}

EVALUATION_NOTE_CONDITIONAL_CLEAR = {
    "initiativesPrecedentes": ["initiativesPrecedentesDetail"],
    "consultationsRealisees": ["consultationsRealiseesDetail"],
    "appuyeesDonnees": ["appuyeesDonneesCommentaires"],
    "consultationsPerspectives": ["consultationsPerspectivesDetail"],
    "estimationCout": ["estimationCoutCommentaires"],
    "adaptationsJuridiques": ["adaptationsJuridiquesCommentaires"],
    "rolesActeursDefinis": ["rolesActeursCommentaires"],
    "etapesMiseEnOeuvre": ["etapesMiseEnOeuvreDetail"],
    "calendrierResponsabilites": ["calendrierResponsabilitesDetail"],
    "objectifsSuiviEval": ["objectifsSuiviEvalCommentaires"],
    "indicateursSuivi": ["indicateursSuiviCommentaires"],
    "mecanismeGouvernance": ["mecanismeGouvernanceCommentaires"],
    "jalonsCles": ["jalonsClesCommentaires"],
}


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


def _empty_payload() -> dict:
    return {"contenu": {}, "history": []}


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


@phase2_elaboration_bp.get("/evaluation-note")
@jwt_required()
@role_required()
def list_evaluation_notes():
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


@phase2_elaboration_bp.post("/evaluation-note")
@jwt_required()
@role_required()
def create_evaluation_note():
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
    link_err = assert_politique_link_allowed(user, pid)
    if link_err:
        return link_err
    payload = merge_body(body)
    payload.pop("policyMeta", None)
    _append_history(payload, "created", user, "Saisie créée et soumise pour revue.")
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


@phase2_elaboration_bp.get("/evaluation-note/<submission_id>")
@jwt_required()
@role_required()
def get_evaluation_note(submission_id):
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
    return jsonify(_serialize_detail(sub))


@phase2_elaboration_bp.patch("/evaluation-note/<submission_id>")
@jwt_required()
@role_required()
def update_evaluation_note(submission_id):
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
    next_payload["history"] = existing.get("history") or []

    old_blk = (sub.payload or {}).get("contenu")
    new_blk = next_payload.get("contenu")
    old_blk = sanitize_contenu(old_blk if isinstance(old_blk, dict) else {})
    new_blk = sanitize_contenu(new_blk if isinstance(new_blk, dict) else {})

    if normalize_contenu(old_blk) == normalize_contenu(new_blk) and _phase1_politique_unchanged(
        pid, sub.politique_publique_id
    ):
        return jsonify(_serialize_detail(sub)), 200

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


@phase2_elaboration_bp.post("/evaluation-note/<submission_id>/decision")
@jwt_required()
@role_required()
def decision_evaluation_note(submission_id):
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
        activity_label="Évaluation ex ante",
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


@phase2_elaboration_bp.delete("/evaluation-note/<submission_id>")
@jwt_required()
@role_required()
def soft_delete_evaluation_note(submission_id):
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
    _append_history(payload, "deleted", user, "Saisie supprimée.")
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


@phase2_elaboration_bp.post("/evaluation-note/<submission_id>/restore")
@jwt_required()
@role_required()
def restore_evaluation_note(submission_id):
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
    _append_history(payload, "restored", user, "Saisie restaurée.")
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
