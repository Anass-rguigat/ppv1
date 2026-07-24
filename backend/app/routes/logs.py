from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from sqlalchemy import or_
from sqlalchemy.orm import contains_eager, joinedload

from app.extensions import db
from app.models import AuditLog, RoleName, User
from app.services.audit_service import KNOWN_AUDIT_ACTIONS, KNOWN_ENTITY_TYPES
from app.security.decorators import current_user, reject_if_actor_blocked, role_required

logs_bp = Blueprint("logs", __name__, url_prefix="/api/logs")


def _user_snapshot(u):
    if not u:
        return None
    role = None
    if u.role:
        role = {
            "id": u.role.id,
            "name": u.role.name,
            "description": u.role.description,
        }
    dept = None
    if u.department:
        dept = {"id": u.department.id, "name": u.department.name}
    return {
        "id": u.id,
        "username": u.username,
        "full_name": u.full_name,
        "email": u.email,
        "is_active": u.is_active,
        "role": role,
        "department": dept,
        "created_at": u.created_at.isoformat() if u.created_at else None,
        "updated_at": u.updated_at.isoformat() if u.updated_at else None,
    }


def _serialize_row(r):
    return {
        "id": r.id,
        "user_id": r.user_id,
        "user": _user_snapshot(getattr(r, "user", None)),
        "action": r.action,
        "entity_type": r.entity_type,
        "entity_id": r.entity_id,
        "timestamp": r.timestamp.isoformat(),
        "meta": r.meta,
    }


def _logs_query_base():
    return AuditLog.query.options(
        joinedload(AuditLog.user).joinedload(User.role),
        joinedload(AuditLog.user).joinedload(User.department),
    )


def _logs_query_with_search(q: str):
    like = f"%{q}%"
    base = AuditLog.query.outerjoin(User, AuditLog.user_id == User.id)
    return base.options(
        contains_eager(AuditLog.user).joinedload(User.role),
        contains_eager(AuditLog.user).joinedload(User.department),
    ).filter(
        or_(
            AuditLog.entity_id.ilike(like),
            AuditLog.entity_type.ilike(like),
            AuditLog.action.ilike(like),
            User.username.ilike(like),
            User.email.ilike(like),
            User.full_name.ilike(like),
        )
    )


@logs_bp.get("")
@jwt_required()
@role_required(RoleName.ADMIN)
def list_logs():
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    q = request.args.get("q")
    entity_type = request.args.get("entity_type")
    action = request.args.get("action")
    user_id = request.args.get("user_id", type=int)
    limit = request.args.get("limit", default=500, type=int)
    limit = min(max(limit, 1), 2000)

    query = _logs_query_with_search(q.strip()) if q and q.strip() else _logs_query_base()
    query = query.order_by(AuditLog.timestamp.desc())

    if entity_type:
        query = query.filter(AuditLog.entity_type == entity_type)
    if action:
        query = query.filter(AuditLog.action == action)
    if user_id:
        query = query.filter(AuditLog.user_id == user_id)

    rows = query.limit(limit).all()
    return jsonify([_serialize_row(r) for r in rows])


@logs_bp.get("/filters")
@jwt_required()
@role_required(RoleName.ADMIN)
def log_filters():
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked

    entity_types = [
        row[0]
        for row in db.session.query(AuditLog.entity_type)
        .distinct()
        .order_by(AuditLog.entity_type.asc())
        .all()
        if row[0]
    ]
    actions = [
        row[0]
        for row in db.session.query(AuditLog.action)
        .distinct()
        .order_by(AuditLog.action.asc())
        .all()
        if row[0]
    ]

    return jsonify(
        {
            "entity_types": entity_types,
            "actions": actions,
            "known_entity_types": list(KNOWN_ENTITY_TYPES),
            "known_actions": list(KNOWN_AUDIT_ACTIONS),
        }
    )


@logs_bp.get("/<int:log_id>")
@jwt_required()
@role_required(RoleName.ADMIN)
def get_log(log_id):
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    r = _logs_query_base().filter(AuditLog.id == log_id).first()
    if not r:
        return jsonify({"error": "Journal introuvable"}), 404
    return jsonify(_serialize_row(r))
