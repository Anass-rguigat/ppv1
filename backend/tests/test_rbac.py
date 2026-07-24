"""Tests RBAC — périmètre créateur / validateur / admin."""

from app.extensions import db
from app.models import PolitiquePublique, ProblematiqueSubmission, RoleName

from conftest import login


def _ensure_politique(client, headers, policy_meta=None):
    pm = policy_meta or {
        "intituleSelection": "Politique RBAC test",
        "ministerePorteur": "MEF",
        "domainePolitique": "Finances",
        "horizonTemporelDebut": "2026",
        "horizonTemporelFin": "2030",
    }
    r = client.post(
        "/api/phase1/politiques-publiques/ensure",
        json={"policyMeta": pm},
        headers=headers,
    )
    assert r.status_code in (200, 201), r.get_json()
    return r.get_json()["id"]


def test_creator_sees_only_own_politiques_and_submissions(app, client):
    h_creator, _ = login(client, "creator_finance")
    h_admin, _ = login(client, "admin")

    pid_creator = _ensure_politique(client, h_creator, {"intituleSelection": "Politique créateur A"})
    pid_admin = _ensure_politique(
        client,
        h_admin,
        {
            "intituleSelection": "Politique admin B",
            "ministerePorteur": "MEF",
            "domainePolitique": "Finances",
            "horizonTemporelDebut": "2026",
            "horizonTemporelFin": "2030",
        },
    )

    list_creator = client.get("/api/phase1/politiques-publiques", headers=h_creator).get_json()
    ids = {p["id"] for p in list_creator["items"]}
    assert pid_creator in ids
    assert pid_admin not in ids

    sub = client.post(
        "/api/phase1/problematiques",
        json={
            "politiquePubliqueId": pid_creator,
            "contenu": {"objectifPrincipalPolitique": "Obj"},
        },
        headers=h_creator,
    )
    assert sub.status_code == 201
    sub_id = sub.get_json()["id"]

    list_subs = client.get("/api/phase1/problematiques", headers=h_creator).get_json()
    assert all(item["id"] == sub_id for item in list_subs["items"])


def test_validator_sees_dept_creator_work_and_can_decide(app, client):
    h_creator, user_creator = login(client, "creator_finance")
    h_validator, _ = login(client, "validator_finance")

    pid = _ensure_politique(client, h_creator, {"intituleSelection": "Politique pour validation"})
    sub = client.post(
        "/api/phase1/problematiques",
        json={
            "politiquePubliqueId": pid,
            "contenu": {"objectifPrincipalPolitique": "Valider moi"},
        },
        headers=h_creator,
    )
    assert sub.status_code == 201
    public_id = sub.get_json()["publicId"]

    pols = client.get("/api/phase1/politiques-publiques", headers=h_validator).get_json()
    assert any(p["id"] == pid for p in pols["items"])

    subs = client.get("/api/phase1/problematiques", headers=h_validator).get_json()
    assert any(s["publicId"] == public_id for s in subs["items"])

    denied_create = client.post(
        "/api/phase1/problematiques",
        json={
            "politiquePubliqueId": pid,
            "contenu": {"objectifPrincipalPolitique": "X"},
        },
        headers=h_validator,
    )
    assert denied_create.status_code == 403

    decision = client.post(
        f"/api/phase1/problematiques/{public_id}/decision",
        json={"status": "validated"},
        headers=h_validator,
    )
    assert decision.status_code == 200
    assert decision.get_json()["status"] == "validated"


def test_validator_other_department_isolated(app, client):
    h_creator, _ = login(client, "creator_finance")
    h_validator_health, _ = login(client, "validator_health")

    pid = _ensure_politique(client, h_creator, {"intituleSelection": "Politique autre dept"})
    pols = client.get("/api/phase1/politiques-publiques", headers=h_validator_health).get_json()
    assert pid not in {p["id"] for p in pols["items"]}


def test_creator_cannot_list_archived_submissions(app, client):
    h_creator, _ = login(client, "creator_finance")
    r = client.get("/api/phase1/problematiques?archived=1", headers=h_creator)
    assert r.status_code == 403


def test_validator_cannot_delete_submission(app, client):
    h_creator, _ = login(client, "creator_finance")
    h_validator, _ = login(client, "validator_finance")

    pid = _ensure_politique(client, h_creator, {"intituleSelection": "Politique no delete val"})
    sub = client.post(
        "/api/phase1/problematiques",
        json={
            "politiquePubliqueId": pid,
            "contenu": {"objectifPrincipalPolitique": "No delete"},
        },
        headers=h_creator,
    )
    assert sub.status_code == 201
    public_id = sub.get_json()["publicId"]

    denied = client.delete(f"/api/phase1/problematiques/{public_id}", headers=h_validator)
    assert denied.status_code == 403


def test_validator_can_restore_creator_submission(app, client):
    h_creator, _ = login(client, "creator_finance")
    h_validator, _ = login(client, "validator_finance")

    pid = _ensure_politique(client, h_creator, {"intituleSelection": "Politique restore val"})
    sub = client.post(
        "/api/phase1/problematiques",
        json={
            "politiquePubliqueId": pid,
            "contenu": {"objectifPrincipalPolitique": "A restaurer"},
        },
        headers=h_creator,
    )
    assert sub.status_code == 201
    public_id = sub.get_json()["publicId"]

    deleted = client.delete(f"/api/phase1/problematiques/{public_id}", headers=h_creator)
    assert deleted.status_code == 200

    archived = client.get("/api/phase1/problematiques?archived=1", headers=h_validator).get_json()
    assert any(s["publicId"] == public_id for s in archived["items"])

    restored = client.post(
        f"/api/phase1/problematiques/{public_id}/restore",
        headers=h_validator,
    )
    assert restored.status_code == 200


def test_admin_users_endpoint_requires_admin(app, client):
    h_creator, _ = login(client, "creator_finance")
    h_admin, _ = login(client, "admin")

    assert client.get("/api/users", headers=h_creator).status_code == 403
    assert client.get("/api/users", headers=h_admin).status_code == 200
