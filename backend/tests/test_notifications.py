"""Notifications — validateurs du même département, résolution à la décision."""

from app.data.platform_seed_data import MINISTERE_EAU, MINISTERE_FINANCES
from conftest import login


def _ensure_politique(client, headers):
    r = client.post(
        "/api/phase1/politiques-publiques/ensure",
        json={
            "policyMeta": {
                "intituleSelection": "Politique notif test",
                "ministerePorteur": "MEF",
                "domainePolitique": "Finances",
                "horizonTemporelDebut": "2026",
                "horizonTemporelFin": "2030",
            }
        },
        headers=headers,
    )
    assert r.status_code in (200, 201), r.get_json()
    return r.get_json()["id"]


def test_creator_cannot_access_notifications(client):
    h_creator, _ = login(client, "creator_finance")
    r = client.get("/api/notifications", headers=h_creator)
    assert r.status_code == 403


def test_create_notifies_same_department_validator_only(client):
    h_creator, _ = login(client, "creator_finance")
    h_validator_fin, _ = login(client, "validator_finance")
    h_validator_health, _ = login(client, "validator_health")

    pid = _ensure_politique(client, h_creator)
    sub = client.post(
        "/api/phase1/problematiques",
        json={
            "politiquePubliqueId": pid,
            "contenu": {"objectifPrincipalPolitique": "Notif test"},
        },
        headers=h_creator,
    )
    assert sub.status_code == 201
    public_id = sub.get_json()["publicId"]

    listed = client.get("/api/notifications", headers=h_validator_fin).get_json()
    match = [n for n in listed if n["public_id"] == public_id]
    assert len(match) == 1
    assert match[0]["entity_type"] == "phase1:problematiques"
    assert match[0]["link_path"].endswith(public_id)

    other_dept = client.get("/api/notifications", headers=h_validator_health).get_json()
    assert not any(n["public_id"] == public_id for n in other_dept)


def test_decision_resolves_notifications(client):
    h_creator, _ = login(client, "creator_finance")
    h_validator, _ = login(client, "validator_finance")

    pid = _ensure_politique(client, h_creator)
    sub = client.post(
        "/api/phase1/problematiques",
        json={
            "politiquePubliqueId": pid,
            "contenu": {"objectifPrincipalPolitique": "À valider"},
        },
        headers=h_creator,
    )
    public_id = sub.get_json()["publicId"]

    before = client.get("/api/notifications", headers=h_validator).get_json()
    assert len(before) >= 1

    decision = client.post(
        f"/api/phase1/problematiques/{public_id}/decision",
        json={"status": "validated"},
        headers=h_validator,
    )
    assert decision.status_code == 200

    after = client.get("/api/notifications", headers=h_validator).get_json()
    assert not any(n["public_id"] == public_id for n in after)

    resolved = client.get("/api/notifications?resolved=all", headers=h_validator).get_json()
    done = [n for n in resolved if n["public_id"] == public_id]
    assert len(done) == 1
    assert done[0]["is_resolved"] is True


def test_admin_does_not_see_validator_workflow_notifications(client):
    """Admin ne voit pas les notifs des validateurs — seulement les siennes (ex. à publier)."""
    h_creator, _ = login(client, "creator_finance")
    h_validator_fin, _ = login(client, "validator_finance")
    h_admin, _ = login(client, "admin")

    pid = _ensure_politique(client, h_creator)
    sub = client.post(
        "/api/phase1/problematiques",
        json={
            "politiquePubliqueId": pid,
            "contenu": {"objectifPrincipalPolitique": "Vue admin"},
        },
        headers=h_creator,
    )
    assert sub.status_code == 201
    public_id = sub.get_json()["publicId"]

    validator_list = client.get("/api/notifications", headers=h_validator_fin).get_json()
    admin_list = client.get("/api/notifications", headers=h_admin).get_json()

    assert any(n["public_id"] == public_id for n in validator_list)
    assert not any(n["public_id"] == public_id for n in admin_list)
