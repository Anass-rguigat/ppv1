from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app.extensions import db, socketio
from app.security.decorators import current_user, reject_if_actor_blocked, role_required
from app.services.audit_service import write_audit_log
from app.security.rbac import forbidden as rbac_forbidden
from app.services.notification_service import (
    _active_admins,
    _user_room,
    can_receive_notifications,
    notification_for_actor,
    notifications_list_query,
    serialize_notification,
    unread_notifications_for_actor,
)

notifications_bp = Blueprint("notifications", __name__, url_prefix="/api/notifications")


def _emit_notification_read(n, *, also_admins: bool) -> None:
    payload = {"id": n.id, "is_read": True}
    socketio.emit("notification_read", payload, room=_user_room(n.recipient_id))
    if also_admins:
        for admin in _active_admins():
            socketio.emit("notification_read", payload, room=_user_room(admin.id))


@notifications_bp.get("")
@jwt_required()
@role_required()
def list_notifications():
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if not can_receive_notifications(user):
        return rbac_forbidden("Les notifications sont réservées aux validateurs et administrateurs.")
    resolved = (request.args.get("resolved") or "").lower()
    include_resolved = resolved == "all"
    rows = notifications_list_query(user, include_resolved=include_resolved).limit(600).all()
    return jsonify([serialize_notification(n, viewer=user) for n in rows[:200]])


@notifications_bp.patch("/<int:notif_id>/read")
@jwt_required()
@role_required()
def mark_notification_read(notif_id):
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if not can_receive_notifications(user):
        return rbac_forbidden()
    n = notification_for_actor(user, notif_id)
    if not n:
        return jsonify({"error": "Introuvable"}), 404
    if not n.is_read:
        n.is_read = True
        db.session.commit()
        _emit_notification_read(n, also_admins=True)
        write_audit_log(user.id, "notification_read", "notification", n.id, {"id": n.id})
    return jsonify({"id": n.id, "is_read": True})


@notifications_bp.post("/read-all")
@jwt_required()
@role_required()
def mark_all_read():
    user = current_user()
    blocked = reject_if_actor_blocked(user)
    if blocked:
        return blocked
    if not can_receive_notifications(user):
        return rbac_forbidden()
    notifications = unread_notifications_for_actor(user)
    for n in notifications:
        n.is_read = True
    db.session.commit()
    for n in notifications:
        _emit_notification_read(n, also_admins=True)
    write_audit_log(user.id, "notifications_read_all", "notification", "all")
    return jsonify({"message": "Toutes les notifications ont été marquées comme lues."}), 200
