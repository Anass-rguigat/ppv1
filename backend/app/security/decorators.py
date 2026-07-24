from functools import wraps

from flask import jsonify, request
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

from app.models import RoleName, User


def reject_if_actor_blocked(user):
    """Inactive user → no API access. Returns (response, status) or None."""
    if not user.is_active:
        return jsonify({"error": "User inactive"}), 403
    role = getattr(user, "role", None)
    if role is None:
        return jsonify({"error": "Role missing"}), 403
    return None


def current_user():
    uid = int(get_jwt_identity())
    return User.query.get_or_404(uid)


def _normalize_role_arg(role) -> str:
    if isinstance(role, RoleName):
        return role.value
    return str(role).strip().upper()


def role_required(*roles):
    """Auth obligatoire ; si des rôles sont passés, l'acteur doit en avoir un."""

    allowed = {_normalize_role_arg(r) for r in roles} if roles else None

    def wrapper(fn):
        @wraps(fn)
        def inner(*args, **kwargs):
            if request.method == "OPTIONS":
                return "", 204
            verify_jwt_in_request()
            user = current_user()
            blocked = reject_if_actor_blocked(user)
            if blocked:
                return blocked
            if allowed is not None:
                role_name = user.role.name if user.role else None
                if role_name not in allowed:
                    return jsonify({"error": "Accès refusé", "code": "forbidden"}), 403
            return fn(*args, **kwargs)

        return inner

    return wrapper


def same_department_or_admin(entity_department_id):
    user = current_user()
    role_name = user.role.name if user.role else None
    if role_name == RoleName.ADMIN.value:
        return True
    return user.department_id == entity_department_id
