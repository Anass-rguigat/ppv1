from flask import Flask, jsonify, request
from flask_cors import CORS
from marshmallow import ValidationError
from sqlalchemy.engine.url import make_url
from sqlalchemy.exc import IntegrityError
from werkzeug.exceptions import HTTPException
from werkzeug.middleware.proxy_fix import ProxyFix
import traceback

from app.config import Config
from app.extensions import bcrypt, db, init_redis, jwt, limiter, migrate, socketio
from app.models import RefreshTokenBlocklist, User
from app.services.audit_service import write_audit_log
from app.services.connection_audit import build_light_request_meta
from app.routes.admin_dashboard import admin_dashboard_bp
from app.routes.admin_meta import admin_meta_bp
from app.routes.departments_mgmt import departments_bp
from app.routes.auth import auth_bp
from app.routes.logs import logs_bp
from app.routes.notifications import notifications_bp
from app.routes.phase1_cadrage import phase1_cadrage_bp
from app.routes.phase2_elaboration import phase2_elaboration_bp
from app.routes.phase2_formalisation import phase2_formalisation_bp
from app.routes.phase3_checklist import phase3_checklist_bp
from app.routes.politiques_publiques import politiques_bp
from app.routes.roles_mgmt import roles_mgmt_bp
from app.routes.obs_admin import obs_admin_bp
from app.routes.obs_public import obs_public_bp
from app.routes.users import users_bp
from app.sockets.events import register_socket_events


def create_app(config_object=Config):
    app = Flask(__name__)
    app.config.from_object(config_object)
    # Motif regex : « /api/* » seul ne convient pas — en regex, * porte sur « / »
    # et ne matche pas « /api/roles ». Utiliser « /api/.* » pour toutes les routes API.
    CORS(
        app,
        resources={r"/api/.*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
        allow_headers=["Content-Type", "Authorization", "X-CSRF-TOKEN"],
        expose_headers=["Content-Type"],
    )
    if app.config.get("TRUST_PROXY"):
        app.wsgi_app = ProxyFix(app.wsgi_app, x_proto=1, x_host=1)

    db.init_app(app)
    migrate.init_app(app, db)
    bcrypt.init_app(app)
    jwt.init_app(app)
    limiter.init_app(app)
    # Hard-disable limiter when config says so (avoids Redis dependency in dev).
    limiter.enabled = bool(app.config.get("RATELIMIT_ENABLED", False))

    @limiter.request_filter
    def _limiter_skip_cors_preflight():
        """Les prévols OPTIONS ne doivent pas consommer le quota (sinon 429 → échec CORS)."""
        return request.method == "OPTIONS"

    socketio.init_app(
        app,
        message_queue=app.config["SOCKETIO_MESSAGE_QUEUE"],
        cors_allowed_origins=app.config["CORS_ORIGINS"],
    )
    init_redis(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_meta_bp)
    app.register_blueprint(admin_dashboard_bp)
    app.register_blueprint(departments_bp)
    app.register_blueprint(users_bp)
    app.register_blueprint(roles_mgmt_bp)
    app.register_blueprint(notifications_bp)
    app.register_blueprint(logs_bp)
    app.register_blueprint(phase1_cadrage_bp)
    app.register_blueprint(phase2_elaboration_bp)
    app.register_blueprint(phase2_formalisation_bp)
    app.register_blueprint(phase3_checklist_bp)
    app.register_blueprint(politiques_bp)
    app.register_blueprint(obs_public_bp)
    app.register_blueprint(obs_admin_bp)
    register_socket_events(socketio)

    if app.debug:
        try:
            u = make_url(app.config["SQLALCHEMY_DATABASE_URI"])
            app.logger.warning(
                "IMS API DB host=%s database=%s - restart after editing backend/.env",
                u.host,
                u.database,
            )
        except Exception:
            app.logger.warning(
                "IMS API could not parse SQLALCHEMY_DATABASE_URI for startup log"
            )

    @jwt.token_in_blocklist_loader
    def is_token_revoked(_, jwt_payload):
        jti = jwt_payload["jti"]
        return RefreshTokenBlocklist.query.filter_by(jti=jti).first() is not None

    @jwt.token_verification_loader
    def jwt_must_match_session_version(_jwt_header, jwt_payload):
        """Invalider access/refresh émis avant un bump token_version."""
        try:
            uid = int(jwt_payload["sub"])
        except (KeyError, TypeError, ValueError):
            return False
        user = db.session.get(User, uid)
        if not user or not user.is_active:
            return False
        if not user.role:
            return False
        try:
            claimed_tv = int(jwt_payload.get("tv", 0))
        except (TypeError, ValueError):
            return False
        return claimed_tv == int(user.token_version)

    @jwt.token_verification_failed_loader
    def jwt_session_version_failed(_jwt_header, _jwt_payload):
        return jsonify({"error": "Session invalidée ou expirée"}), 401

    @jwt.revoked_token_loader
    def jwt_on_revoked_token(_jwt_header, jwt_payload):
        """
        Refresh révoqué rejoué: rotation précédente, déconnexion, ou tentative d'abus.
        On augmente token_version pour couper tous les JWT encore valides chronologiquement.
        """
        if jwt_payload.get("type") == "refresh":
            try:
                uid = int(jwt_payload["sub"])
                user = db.session.get(User, uid)
                if user is not None:
                    user.token_version = int(user.token_version) + 1
                    write_audit_log(
                        uid,
                        "refresh_token_replay",
                        "auth",
                        str(uid),
                        build_light_request_meta(request),
                    )
                    db.session.commit()
            except Exception:
                db.session.rollback()
        return jsonify({"error": "Session invalidée ou expirée"}), 401

    @app.get("/api/health")
    def health():
        payload = {"status": "ok"}
        if app.debug:
            try:
                u = make_url(app.config["SQLALCHEMY_DATABASE_URI"])
                payload["db"] = {"host": u.host, "database": u.database}
            except Exception:
                payload["db"] = {"parse_error": True}
        return jsonify(payload)

    @app.errorhandler(ValidationError)
    def handle_validation_error(err):
        return jsonify({"error": "Validation failed", "details": err.messages}), 400

    @app.errorhandler(IntegrityError)
    def handle_integrity_error(_err):
        db.session.rollback()
        return jsonify({"error": "Conflict: duplicate or invalid relational data"}), 409

    @app.errorhandler(HTTPException)
    def handle_http_exception(err):
        # Let standard HTTP errors (404, 405, 401, 403…) reach the client unchanged.
        response = err.get_response()
        response.data = jsonify({"error": err.description}).data
        response.content_type = "application/json"
        return response

    @app.errorhandler(Exception)
    def handle_unexpected_error(err):
        # Ensure we always log the traceback (useful in non-debug SocketIO runs).
        try:
            app.logger.exception("Unhandled exception: %s", err)
        except Exception:
            print("Unhandled exception:", err)
            traceback.print_exc()
        # In production you would not expose details; here we include a minimal marker.
        return jsonify({"error": "Internal Server Error"}), 500

    @app.after_request
    def set_security_headers(response):
        # Prevent MIME-type sniffing
        response.headers["X-Content-Type-Options"] = "nosniff"
        
        # Prevent Clickjacking
        response.headers["X-Frame-Options"] = "DENY"
        
        # Strict Referrer Policy
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        
        # Hardware Security Policy
        response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=(), payment=()"
        
        # XSS Protection (Legacy but useful for older browsers)
        response.headers["X-XSS-Protection"] = "1; mode=block"
        
        # HSTS removed for localhost/dev
        
        # Advanced Content Security Policy (CSP)
        # Allow 'self', Google Fonts, and specific local dev ports
        csp_rules = [
            "default-src 'self'",
            "script-src 'self' 'unsafe-inline' 'unsafe-eval'", # unsafe-inline/eval needed for some React dev tools/socket logic, but kept minimal
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "font-src 'self' https://fonts.gstatic.com data:",
            "img-src 'self' data: blob: https:",
            "connect-src 'self' http://localhost:5000 ws://localhost:5000 http://localhost:5173 ws://localhost:5173 https://* wss://*",
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self'"
        ]
        response.headers["Content-Security-Policy"] = "; ".join(csp_rules)
        
        return response

    return app
