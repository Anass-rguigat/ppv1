"""Tableau de bord — accès admin uniquement."""

from app.routes.admin_dashboard import _audit_category

from conftest import login


def test_audit_category_mapping():
    assert _audit_category("phase1:risques", "create") == "cncpp"
    assert _audit_category("politique_publique", "update") == "cncpp"
    assert _audit_category("obs_policy", "create") == "observatoire"
    assert _audit_category("user", "update") == "user"
    assert _audit_category("role", "update") == "user"
    assert _audit_category("department", "create") == "department"
    assert _audit_category("notification", "notification_read") == "notification"
    assert _audit_category("auth", "login_failed") == "security"
    assert _audit_category("user", "login") == "security"
    assert _audit_category("unknown_entity", "create") is None


def test_admin_dashboard_overview(client):
    h_admin, _ = login(client, "admin")
    r = client.get("/api/admin/dashboard-overview", headers=h_admin)
    assert r.status_code == 200
    data = r.get_json()
    assert "users" in data
    assert "submissions" in data
    assert "observatoire" in data
    assert "audit" in data
    assert "executiveBrief" in data
    assert "attentionItems" in data
    assert "platformDomains" in data
    assert "activityPulse" in data
    assert "indicateurs" in data
    assert "portalContent" in data
    assert len(data["submissions"]["modules"]) >= 8
    assert "published" in data["submissions"]["totals"]
    assert "publishable" in data["submissions"]
    assert len(data["observatoire"]["modules"]) >= 9
    assert "last7Days" in data["audit"]
    assert "health" in data["executiveBrief"]
    assert "lines" in data["executiveBrief"]
    assert len(data["platformDomains"]) == 3
    assert "byCategory" in data["activityPulse"]
    assert "governance" not in data["activityPulse"]["byCategory"]
    assert "user" in data["activityPulse"]["byCategory"]
    assert "department" in data["activityPulse"]["byCategory"]
    assert "notification" in data["activityPulse"]["byCategory"]
    assert "published" in data["indicateurs"]
    assert "in_review" in data["indicateurs"]
    assert "configuredPages" in data["portalContent"]
    assert isinstance(data["portalContent"]["pages"], list)
    for mod in data["submissions"]["modules"]:
        assert "published" in mod

def test_creator_denied_dashboard_overview(client):
    h_creator, _ = login(client, "creator_finance")
    r = client.get("/api/admin/dashboard-overview", headers=h_creator)
    assert r.status_code == 403
