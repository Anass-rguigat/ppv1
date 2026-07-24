import os
from datetime import timedelta
from pathlib import Path

from dotenv import load_dotenv

# Resolve backend/.env regardless of Flask cwd (e.g. running from repo root).
_BACKEND_ROOT = Path(__file__).resolve().parent.parent
load_dotenv(_BACKEND_ROOT / ".env")


def env_bool(name, default):
    value = os.getenv(name)
    if value is None:
        return default
    return value.strip().lower() in {"1", "true", "yes", "on"}


class Config:
    SECRET_KEY = os.getenv("SECRET_KEY", "change-me")
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "change-me-too")
    # Local default: MySQL root, empty password, database app2 (override in backend/.env).
    SQLALCHEMY_DATABASE_URI = os.getenv(
        "DATABASE_URL", "mysql+pymysql://root:@127.0.0.1:3306/app2"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    _socketio_mq = os.getenv("SOCKETIO_MESSAGE_QUEUE")
    if _socketio_mq is not None and _socketio_mq.strip().lower() in {"", "none", "false", "0"}:
        SOCKETIO_MESSAGE_QUEUE = None
    elif _socketio_mq:
        SOCKETIO_MESSAGE_QUEUE = _socketio_mq
    else:
        SOCKETIO_MESSAGE_QUEUE = REDIS_URL
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=15)
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=7)
    JWT_TOKEN_LOCATION = ["headers", "cookies"]
    # En prod : JWT_COOKIE_SECURE=True + HTTPS (+ SameSite Strict si usages compatibles).
    JWT_COOKIE_SECURE = env_bool("JWT_COOKIE_SECURE", False)
    JWT_COOKIE_CSRF_PROTECT = env_bool("JWT_COOKIE_CSRF_PROTECT", True)
    JWT_COOKIE_SAMESITE = os.getenv("JWT_COOKIE_SAMESITE", "Lax")
    JWT_REFRESH_COOKIE_PATH = "/api/auth"
    RATELIMIT_STORAGE_URI = REDIS_URL
    # Désactivé par défaut (Strict Mode, hot reload). Prod : RATELIMIT_ENABLED=true dans .env
    RATELIMIT_ENABLED = env_bool("RATELIMIT_ENABLED", False)
    RATELIMIT_DEFAULT = os.getenv("RATELIMIT_DEFAULT", "200/hour")
    SOCKETIO_MESSAGE_QUEUE = REDIS_URL
    CORS_ORIGINS = [
        o.strip()
        for o in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174",
        ).split(",")
        if o.strip()
    ]
    TRUST_PROXY = env_bool("TRUST_PROXY", True)
    MAX_CONTENT_LENGTH = 20 * 1024 * 1024
    OBS_UPLOAD_ROOT = os.getenv(
        "OBS_UPLOAD_ROOT", str(_BACKEND_ROOT / "uploads" / "obs")
    )
    OBS_DOCUMENT_MAX_BYTES = int(os.getenv("OBS_DOCUMENT_MAX_BYTES", str(15 * 1024 * 1024)))
    PREFERRED_URL_SCHEME = "https"
    SESSION_COOKIE_SECURE = env_bool("SESSION_COOKIE_SECURE", False)
    SESSION_COOKIE_SAMESITE = os.getenv("SESSION_COOKIE_SAMESITE", "Lax")
    # Login brute-force guard (Redis-backed). Tightened for government-grade security.
    LOGIN_RATE_LIMIT = os.getenv("LOGIN_RATE_LIMIT", "10/minute")


class TestingConfig(Config):
    TESTING = True
    JWT_COOKIE_SECURE = False
    JWT_COOKIE_CSRF_PROTECT = False
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    RATELIMIT_ENABLED = False
    SOCKETIO_MESSAGE_QUEUE = None
    REDIS_URL = "redis://localhost:6379/15"
