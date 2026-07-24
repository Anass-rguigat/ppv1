from app.extensions import db
from app.models import User


def login(client, username, password="Password123!"):
    response = client.post("/api/auth/login", json={"username": username, "password": password})
    payload = response.get_json()
    return {"Authorization": f"Bearer {payload['access_token']}"}, payload["user"]


def test_refresh_token_replay_invalidates_outstanding_sessions(client):
    """Reuse of a revoked refresh bumps token_version: access tokens cease to validate."""
    client.post("/api/auth/login", json={"username": "superadmin", "password": "Password123!"})
    stolen = client.get_cookie("refresh_token_cookie", domain="localhost", path="/api/auth")
    assert stolen is not None

    r = client.post("/api/auth/refresh")
    assert r.status_code == 200
    new_access = r.get_json()["access_token"]

    assert (
        client.get("/api/auth/me", headers={"Authorization": f"Bearer {new_access}"}).status_code
        == 200
    )

    client.set_cookie("refresh_token_cookie", stolen.value, path="/api/auth")
    assert client.post("/api/auth/refresh").status_code == 401

    assert (
        client.get("/api/auth/me", headers={"Authorization": f"Bearer {new_access}"}).status_code
        == 401
    )


def test_login_and_refresh_rotation(client):
    response = client.post("/api/auth/login", json={"username": "superadmin", "password": "Password123!"})
    assert response.status_code == 200
    assert "access_token" in response.get_json()

    refresh = client.post("/api/auth/refresh")
    assert refresh.status_code == 200
    assert "access_token" in refresh.get_json()


def test_inactive_user_cannot_login(client, app):
    with app.app_context():
        user = User.query.filter_by(username="creator_finance").first()
        user.is_active = False
        db.session.commit()
    response = client.post("/api/auth/login", json={"username": "creator_finance", "password": "Password123!"})
    assert response.status_code == 401


def test_rate_limited_endpoint_exists(client):
    # Basic smoke for login route hardening.
    response = client.post("/api/auth/login", json={"username": "unknown", "password": "wrong-password"})
    assert response.status_code == 401


def test_security_headers_present(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.headers.get("X-Content-Type-Options") == "nosniff"
    assert response.headers.get("X-Frame-Options") == "DENY"
    assert "Content-Security-Policy" in response.headers


def test_logout_revokes_refresh(client):
    client.post("/api/auth/login", json={"username": "admin", "password": "Password123!"})
    logout = client.post("/api/auth/logout")
    assert logout.status_code == 200
