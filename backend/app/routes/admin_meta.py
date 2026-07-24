from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required

from app.models import Department
from app.security.decorators import current_user, reject_if_actor_blocked, role_required

admin_meta_bp = Blueprint("admin_meta", __name__, url_prefix="/api/meta")


@admin_meta_bp.get("/departments")
@jwt_required()
@role_required()
def list_departments():
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    rows = (
        Department.query.filter_by(is_archived=False).order_by(Department.name).all()
    )
    return jsonify([{"id": d.id, "name": d.name} for d in rows])
