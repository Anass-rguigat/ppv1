from flask import Blueprint, jsonify, request
from flask_jwt_extended import (
    create_access_token,
    create_refresh_token,
    decode_token,
    get_jwt,
    get_jwt_identity,
    jwt_required,
    set_refresh_cookies,
    unset_jwt_cookies,
    verify_jwt_in_request,
)

from app.config import Config
from app.extensions import bcrypt, db
from app.models import AuditLog, RefreshTokenBlocklist, User
from app.schemas.common import LoginSchema
from app.services.audit_service import audit_login_failed, write_audit_log
from app.services.connection_audit import build_light_request_meta, build_login_audit_meta

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")
login_schema = LoginSchema()


def _jwt_session_claims(user):
    """Revendication `tv`: doit correspondre à user.token_version (invalidation famille)."""
    return {"tv": int(user.token_version)}


def _tokens_for_user(user):
    claims = _jwt_session_claims(user)
    return (
        create_access_token(identity=str(user.id), additional_claims=claims),
        create_refresh_token(identity=str(user.id), additional_claims=claims),
    )


def _cookie_max_age_seconds():
    try:
        return int(Config.JWT_REFRESH_TOKEN_EXPIRES.total_seconds())
    except Exception:
        # Fallback: 7 days
        return 7 * 24 * 60 * 60


@auth_bp.post("/login")
def login():
    try:
        payload = request.get_json(force=True)
        data = login_schema.load(payload)
        client_ctx = data.get("client_context")
        user = User.query.filter_by(username=data["username"]).first()
        audit_meta = build_login_audit_meta(request, client_ctx)
        if not user or not user.is_active:
            audit_login_failed(
                user_id=user.id if user else None,
                username=data["username"],
                meta={**audit_meta, "reason": "unknown_or_inactive_user"},
            )
            db.session.commit()
            return jsonify({"error": "Invalid credentials"}), 401
        if not user.role:
            audit_login_failed(
                user_id=user.id,
                username=data["username"],
                meta={**audit_meta, "reason": "missing_role"},
            )
            db.session.commit()
            return jsonify({"error": "Invalid credentials"}), 401
        if not bcrypt.check_password_hash(user.password_hash, data["password"]):
            audit_login_failed(
                user_id=user.id,
                username=data["username"],
                meta={**audit_meta, "reason": "invalid_password"},
            )
            db.session.commit()
            return jsonify({"error": "Invalid credentials"}), 401

        access, refresh = _tokens_for_user(user)
        resp = jsonify(
            {
                "access_token": access,
                "user": {
                    "id": user.id,
                    "username": user.username,
                    "full_name": user.full_name,
                    "email": user.email,
                    "is_active": user.is_active,
                    "role": user.role.name,
                    "department_id": user.department_id,
                    "department_name": user.department.name if user.department else None,
                    "department_abbr": user.department.abbr if user.department else None,
                },
                "connection_audit": audit_meta,
            }
        )
        set_refresh_cookies(resp, refresh)
        # Sentinel cookie for frontend to avoid noisy 401 refresh calls
        resp.set_cookie(
            "ims_session_active",
            "1",
            max_age=_cookie_max_age_seconds(),
            samesite="Lax",
            secure=False,
        )
        write_audit_log(user.id, "login", "user", str(user.id), audit_meta)
        db.session.commit()
        return resp, 200
    except Exception as e:
        import traceback

        traceback.print_exc()
        db.session.rollback()
        return jsonify({"error": "Internal Server Error", "details": str(e)}), 500


@auth_bp.post("/refresh")
@jwt_required(refresh=True)
def refresh():
    uid = get_jwt_identity()
    user = db.session.get(User, int(uid))
    if not user or not user.is_active:
        return jsonify({"error": "Unauthorized"}), 401
    if not user.role:
        return jsonify({"error": "Unauthorized"}), 401
    old_jti = get_jwt()["jti"]
    db.session.add(RefreshTokenBlocklist(jti=old_jti, user_id=int(uid)))
    access, refresh_token = _tokens_for_user(user)
    resp = jsonify({"access_token": access})
    set_refresh_cookies(resp, refresh_token)
    resp.set_cookie(
        "ims_session_active",
        "1",
        max_age=_cookie_max_age_seconds(),
        samesite="Lax",
        secure=False,
    )
    write_audit_log(int(uid), "token_rotation", "auth", str(uid), build_light_request_meta(request))
    db.session.commit()
    return resp


@auth_bp.post("/logout")
def logout():
    logged_out_user_id = None
    refresh_token = request.cookies.get("refresh_token_cookie")
    try:
        if refresh_token:
            payload = decode_token(refresh_token, allow_expired=True)
            uid = int(payload["sub"])
            jti = payload["jti"]
            exists = RefreshTokenBlocklist.query.filter_by(jti=jti).first()
            if not exists:
                db.session.add(RefreshTokenBlocklist(jti=jti, user_id=uid))
                write_audit_log(uid, "logout", "user", str(uid), build_light_request_meta(request))
                db.session.commit()
                logged_out_user_id = uid
    except Exception:
        # Keep logout idempotent for clients lacking/invalid refresh cookie.
        pass

    if logged_out_user_id is None:
        try:
            verify_jwt_in_request(optional=True)
            identity = get_jwt_identity()
            if identity is not None:
                uid = int(identity)
                write_audit_log(
                    uid,
                    "logout",
                    "user",
                    str(uid),
                    build_light_request_meta(request),
                    commit=True,
                )
        except Exception:
            pass

    resp = jsonify({"message": "Logged out"})
    unset_jwt_cookies(resp)
    resp.delete_cookie("ims_session_active")
    return resp, 200


@auth_bp.get("/last-connection")
@jwt_required()
def last_connection():
    """Dernière connexion enregistrée (méta issue du journal d'audit)."""
    uid = int(get_jwt_identity())
    row = (
        AuditLog.query.filter_by(user_id=uid, action="login", entity_type="user")
        .order_by(AuditLog.timestamp.desc())
        .first()
    )
    if not row:
        return jsonify({"meta": None, "timestamp": None})
    return jsonify({"meta": row.meta or {}, "timestamp": row.timestamp.isoformat()})


@auth_bp.get("/me")
@jwt_required()
def me():
    """Retourne l'utilisateur actuellement authentifié."""
    uid = get_jwt_identity()
    user = db.session.get(User, int(uid))
    if not user or not user.is_active:
        return jsonify({"error": "Unauthorized"}), 401
    if not user.role:
        return jsonify({"error": "Unauthorized"}), 401
    return jsonify({
        "user": {
            "id": user.id,
            "username": user.username,
            "full_name": user.full_name,
            "email": user.email,
            "is_active": user.is_active,
            "role": user.role.name,
            "department_id": user.department_id,
            "department_name": user.department.name if user.department else None,
            "department_abbr": user.department.abbr if user.department else None,
        }
    }), 200
