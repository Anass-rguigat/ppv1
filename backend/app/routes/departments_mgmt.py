from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app.extensions import db
from app.models import Department, RoleName
from app.models.entities import now_utc
from app.schemas.common import DepartmentCreateSchema, DepartmentUpdateSchema
from app.security.decorators import (
    current_user,
    reject_if_actor_blocked,
    role_required,
)
from app.data.platform_seed_data import ministry_abbr
from app.services.audit_service import write_audit_log

departments_bp = Blueprint("departments", __name__, url_prefix="/api/departments")
create_schema = DepartmentCreateSchema()
update_schema = DepartmentUpdateSchema()


def _department_row(d: Department):
    return {
        "id": d.id,
        "name": d.name,
        "abbr": d.abbr or ministry_abbr(d.name),
        "is_archived": d.is_archived,
        "archived_at": d.archived_at.isoformat() if d.archived_at else None,
        "created_at": d.created_at.isoformat() if d.created_at else None,
    }


@departments_bp.get("")
@jwt_required()
@role_required(RoleName.ADMIN)
def list_departments():
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    only_archived = request.args.get("only_archived") == "1"
    include_archived = request.args.get("include_archived") == "1"

    if only_archived:
        rows = Department.query.filter_by(is_archived=True).order_by(Department.name).all()
        return jsonify([_department_row(d) for d in rows])

    q = Department.query
    if not include_archived:
        q = q.filter_by(is_archived=False)
    rows = q.order_by(Department.name).all()
    return jsonify([_department_row(d) for d in rows])


@departments_bp.get("/<int:department_id>")
@jwt_required()
@role_required(RoleName.ADMIN)
def get_department(department_id):
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    d = Department.query.get_or_404(department_id)
    return jsonify(_department_row(d))


@departments_bp.post("")
@jwt_required()
@role_required(RoleName.ADMIN)
def create_department():
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    data = create_schema.load(request.get_json(force=True))
    name = data["name"].strip()
    abbr = (data.get("abbr") or "").strip() or ministry_abbr(name)
    dep = Department(name=name, abbr=abbr[:16], is_archived=False, archived_at=None)
    db.session.add(dep)
    db.session.flush()
    write_audit_log(actor.id, "create", "department", dep.id, {"name": name})
    db.session.commit()
    return jsonify(_department_row(dep)), 201


@departments_bp.patch("/<int:department_id>")
@jwt_required()
@role_required(RoleName.ADMIN)
def update_department(department_id):
    actor = current_user()
    blocked = reject_if_actor_blocked(actor)
    if blocked:
        return blocked
    dep = Department.query.get_or_404(department_id)
    raw = request.get_json(force=True)
    payload = update_schema.load(raw, partial=True)
    if not payload:
        return jsonify({"error": "Aucun champ à mettre à jour."}), 400

    if "name" in payload:
        dep.name = payload["name"].strip()

    if "abbr" in payload:
        dep.abbr = payload["abbr"].strip()[:16]

    if "is_archived" in payload:
        dep.is_archived = bool(payload["is_archived"])
        dep.archived_at = now_utc() if dep.is_archived else None

    if "is_archived" in payload and payload["is_archived"]:
        write_audit_log(actor.id, "archive", "department", dep.id, payload)
    elif "is_archived" in payload and not payload["is_archived"]:
        write_audit_log(actor.id, "restore", "department", dep.id, payload)
    else:
        write_audit_log(actor.id, "update", "department", dep.id, payload)
    db.session.commit()
    return jsonify(_department_row(dep))
