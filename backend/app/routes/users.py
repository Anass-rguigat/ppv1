from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app.extensions import bcrypt, db
from app.models import RoleName, User
from app.schemas.common import UserCreateSchema, UserStatusSchema, UserUpdateSchema
from app.security.decorators import (
    current_user,
    reject_if_actor_blocked,
    role_required,
)
from app.services.audit_service import write_audit_log

users_bp = Blueprint("users", __name__, url_prefix="/api/users")
create_schema = UserCreateSchema()
update_schema = UserUpdateSchema()
status_schema = UserStatusSchema()


@users_bp.post("")
@jwt_required()
@role_required(RoleName.ADMIN)
def create_user():
    data = create_schema.load(request.get_json(force=True))
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    user = User(
        username=data["username"],
        full_name=data.get("full_name"),
        email=data["email"],
        password_hash=bcrypt.generate_password_hash(data["password"]).decode("utf-8"),
        role_id=data["role_id"],
        department_id=data["department_id"],
        is_active=True,
    )
    db.session.add(user)
    db.session.flush()
    write_audit_log(
        actor.id,
        "create",
        "user",
        str(user.id),
        {"username": user.username, "email": user.email},
    )
    db.session.commit()
    return jsonify({"id": user.id}), 201


@users_bp.patch("/<int:user_id>/status")
@jwt_required()
@role_required(RoleName.ADMIN)
def set_user_status(user_id):
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    user = User.query.get_or_404(user_id)
    data = status_schema.load(request.get_json(force=True))
    user.is_active = bool(data["is_active"])
    write_audit_log(actor.id, "update", "user", user.id, {"is_active": user.is_active})
    db.session.commit()
    return jsonify({"id": user.id, "is_active": user.is_active})


@users_bp.patch("/<int:user_id>")
@jwt_required()
@role_required(RoleName.ADMIN)
def update_user(user_id):
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    user = User.query.get_or_404(user_id)
    raw = request.get_json(force=True)
    payload = update_schema.load(raw, partial=True)

    touches_profile = any(k in payload for k in ("username", "email", "full_name"))
    touches_assign = any(k in payload for k in ("role_id", "department_id"))

    if not touches_profile and not touches_assign:
        return jsonify({"error": "No valid fields to update"}), 400

    if "username" in payload:
        uname = payload["username"].strip()
        taken = User.query.filter(User.username == uname, User.id != user.id).first()
        if taken:
            return jsonify({"error": "Identifiant déjà utilisé."}), 409
        user.username = uname

    if "email" in payload:
        email = payload["email"]
        taken = User.query.filter(User.email == email, User.id != user.id).first()
        if taken:
            return jsonify({"error": "E-mail déjà utilisé."}), 409
        user.email = email

    if "role_id" in payload:
        user.role_id = int(payload["role_id"])
    if "department_id" in payload:
        user.department_id = int(payload["department_id"])
    if "full_name" in payload:
        fn = payload["full_name"]
        user.full_name = (fn.strip() or None) if isinstance(fn, str) else fn

    write_audit_log(actor.id, "update", "user", user.id, payload)
    db.session.commit()
    return jsonify({"id": user.id})


@users_bp.get("/<int:user_id>")
@jwt_required()
@role_required(RoleName.ADMIN)
def get_user(user_id):
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    user = User.query.get_or_404(user_id)
    return jsonify(
            {
                "id": user.id,
                "username": user.username,
                "full_name": user.full_name,
                "email": user.email,
                "role": user.role.name,
                "role_id": user.role_id,
                "department_id": user.department_id,
                "department_name": user.department.name if user.department else None,
                "department_abbr": user.department.abbr if user.department else None,
                "is_active": user.is_active,
                "created_at": user.created_at.isoformat() if user.created_at else None,
                "updated_at": user.updated_at.isoformat() if user.updated_at else None,
            }
    )


@users_bp.get("")
@jwt_required()
@role_required(RoleName.ADMIN)
def list_users():
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    users = User.query.all()
    return jsonify(
        [
            {
                "id": u.id,
                "username": u.username,
                "full_name": u.full_name,
                "email": u.email,
                "role": u.role.name,
                "role_id": u.role_id,
                "department_id": u.department_id,
                "department_name": u.department.name if u.department else None,
                "department_abbr": u.department.abbr if u.department else None,
                "is_active": u.is_active,
            }
            for u in users
        ]
    )
