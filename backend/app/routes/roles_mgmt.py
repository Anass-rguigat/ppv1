from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required

from app.models import Role, RoleName
from app.security.decorators import current_user, reject_if_actor_blocked, role_required

roles_mgmt_bp = Blueprint("roles_mgmt", __name__, url_prefix="/api/roles")


def _serialize(role):
    return {
        "id": role.id,
        "name": role.name,
        "description": role.description,
    }

def _system_role(role):
    return role.name in {r.value for r in RoleName}


@roles_mgmt_bp.get("")
@jwt_required()
@role_required()
def list_roles():
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    rows = Role.query.order_by(Role.id.asc()).all()
    return jsonify([_serialize(r) for r in rows])
