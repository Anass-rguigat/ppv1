"""Vérifie que les mutations métier alimentent le journal d'audit."""

from app.extensions import db
from app.models import AuditLog, User
from app.models.observatoire import ObsDomain

from conftest import login


def _domain_id_for_user(app, username: str) -> int:
    with app.app_context():
        user = User.query.filter_by(username=username).first()
        assert user and user.department_id
        domain = ObsDomain.query.filter_by(department_id=user.department_id).first()
        if not domain:
            domain = ObsDomain(
                slug=f"audit-domain-{user.department_id}",
                label="Domaine audit test",
                icon_key="folder",
                department_id=user.department_id,
            )
            db.session.add(domain)
            db.session.commit()
        return domain.id


def _ensure_politique(client, headers, app, username="creator_finance"):
    domain_id = _domain_id_for_user(app, username)
    r = client.post(
        "/api/phase1/politiques-publiques/ensure",
        json={
            "domainId": domain_id,
            "policyMeta": {
                "intituleSelection": "Politique audit test",
                "ministerePorteur": "MEF",
                "domainePolitique": "Domaine audit test",
                "horizonTemporelDebut": "2026",
                "horizonTemporelFin": "2030",
            },
        },
        headers=headers,
    )
    assert r.status_code in (200, 201), r.get_json()
    return r.get_json()["id"]


def test_phase1_create_writes_audit_log(client, app):
    headers, _ = login(client, "creator_finance")
    pid = _ensure_politique(client, headers, app)
    r = client.post(
        "/api/phase1/problematiques",
        json={
            "politiquePubliqueId": pid,
            "contenu": {"objectifPrincipalPolitique": "Objectif audit"},
        },
        headers=headers,
    )
    assert r.status_code == 201, r.get_json()
    sub_id = r.get_json()["id"]

    with app.app_context():
        row = AuditLog.query.filter_by(
            entity_type="phase1:problematiques",
            entity_id=str(sub_id),
            action="submitted",
        ).first()
        assert row is not None


def test_politique_ensure_create_writes_audit_log(client, app):
    headers, _ = login(client, "creator_finance")
    domain_id = _domain_id_for_user(app, "creator_finance")
    r = client.post(
        "/api/phase1/politiques-publiques/ensure",
        json={
            "domainId": domain_id,
            "policyMeta": {
                "intituleSelection": "__autre__",
                "intituleAutre": "Politique audit ensure",
                "ministerePorteur": "Ministère test",
                "domainePolitique": "Domaine audit test",
            },
        },
        headers=headers,
    )
    assert r.status_code == 201, r.get_json()
    pol_id = r.get_json()["id"]

    with app.app_context():
        row = AuditLog.query.filter_by(
            entity_type="politique_publique",
            entity_id=str(pol_id),
            action="create",
        ).first()
        assert row is not None


def test_decision_writes_accepted_audit_log(client, app):
    creator_headers, _ = login(client, "creator_finance")
    pid = _ensure_politique(client, creator_headers, app)
    created = client.post(
        "/api/phase1/problematiques",
        json={
            "politiquePubliqueId": pid,
            "contenu": {"objectifPrincipalPolitique": "Pour validation"},
        },
        headers=creator_headers,
    )
    assert created.status_code == 201
    sub_id = created.get_json()["id"]
    public_id = created.get_json()["publicId"]

    validator_headers, _ = login(client, "validator_finance")
    decision = client.post(
        f"/api/phase1/problematiques/{public_id}/decision",
        json={"status": "validated"},
        headers=validator_headers,
    )
    assert decision.status_code == 200, decision.get_json()

    with app.app_context():
        row = AuditLog.query.filter_by(
            entity_type="phase1:problematiques",
            entity_id=str(sub_id),
            action="accepted",
        ).first()
        assert row is not None


def test_failed_login_writes_audit_log(client, app):
    r = client.post(
        "/api/auth/login",
        json={"username": "nobody_here_xyz", "password": "wrongpass"},
    )
    assert r.status_code == 401

    with app.app_context():
        row = (
            AuditLog.query.filter_by(action="login_failed")
            .order_by(AuditLog.id.desc())
            .first()
        )
        assert row is not None
        assert row.meta.get("username") == "nobody_here_xyz"
        assert row.meta.get("reason") == "unknown_or_inactive_user"
