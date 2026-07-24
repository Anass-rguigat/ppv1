"""Tests API formalisation ex ante — persistance du questionnaire."""

from app.models import FormalisationSubmission
from app.extensions import db
from app.services.formalisation_payload import (
    contenu_is_complete,
    empty_formalisation_contenu,
    merge_body,
    sanitize_contenu,
)
from tests.conftest import login


def _sample_contenu():
    c = empty_formalisation_contenu()
    c["optionsIdentifieesOuiNon"] = "Oui"
    c["optionsIdentifieesCommentaires"] = "Test Q1"
    c["methodesExAnteOuiNon"] = "Non"
    c["methodesExAnteCommentaires"] = "Test Q2"
    c["coutsBeneficesOuiNon"] = "Oui"
    c["coutsBeneficesCommentaires"] = ""
    c["interactionsPolitiquesOuiNon"] = "Oui"
    c["interactionsPolitiquesCommentaires"] = ""
    c["risquesLimitationsOuiNon"] = "Non"
    c["risquesLimitationsCommentaires"] = "Risque test"
    c["implicationsFinancieresOuiNon"] = "Oui"
    c["implicationsFinancieresCommentaires"] = "Budget"
    return c


def _ensure_politique(client, headers):
    r = client.post(
        "/api/phase1/politiques-publiques/ensure",
        json={
            "policyMeta": {
                "intitulePolitique": "Politique test formalisation",
                "domainePolitique": "Social",
            }
        },
        headers=headers,
    )
    assert r.status_code in (200, 201)
    return r.get_json()["id"]


def test_contenu_is_complete_rejects_empty():
    assert contenu_is_complete(empty_formalisation_contenu()) is False
    assert contenu_is_complete(_sample_contenu()) is True


def test_create_rejects_incomplete_contenu(client):
    headers, _user = login(client, "creator_finance")
    pid = _ensure_politique(client, headers)

    body = {"politiquePubliqueId": pid, "contenu": empty_formalisation_contenu()}
    r = client.post("/api/phase2/formalisation-ex-ante", json=body, headers=headers)
    assert r.status_code == 400


def test_create_and_get_persists_contenu(client, app):
    headers, _user = login(client, "creator_finance")
    pid = _ensure_politique(client, headers)

    contenu = _sample_contenu()
    body = {"politiquePubliqueId": pid, "contenu": contenu}
    r = client.post("/api/phase2/formalisation-ex-ante", json=body, headers=headers)
    assert r.status_code == 201
    data = r.get_json()
    assert data["publicId"].startswith("FRM-")
    stored = sanitize_contenu(data["payload"]["contenu"])
    assert stored["optionsIdentifieesOuiNon"] == "Oui"
    assert stored["methodesExAnteCommentaires"] == "Test Q2"
    assert stored["implicationsFinancieresOuiNon"] == "Oui"
    assert contenu_is_complete(stored)

    sid = data["id"]
    with app.app_context():
        db.session.expire_all()
        row = db.session.get(FormalisationSubmission, sid)
        db_contenu = sanitize_contenu((row.payload or {}).get("contenu"))
        assert db_contenu["implicationsFinancieresOuiNon"] == "Oui"

    r2 = client.get(f"/api/phase2/formalisation-ex-ante/{sid}", headers=headers)
    assert r2.status_code == 200
    detail = r2.get_json()
    again = sanitize_contenu(detail["payload"]["contenu"])
    assert again["implicationsFinancieresOuiNon"] == "Oui"


def test_decision_updates_status(client, app):
    h_creator, user = login(client, "creator_finance")
    h_validator, _ = login(client, "validator_finance")
    pid = _ensure_politique(client, h_creator)
    body = {"politiquePubliqueId": pid, "contenu": _sample_contenu()}
    created = client.post("/api/phase2/formalisation-ex-ante", json=body, headers=h_creator)
    assert created.status_code == 201
    sid = created.get_json()["id"]
    assert created.get_json()["status"] == "in_review"

    val = client.post(
        f"/api/phase2/formalisation-ex-ante/{sid}/decision",
        json={"status": "validated"},
        headers=h_validator,
    )
    assert val.status_code == 200
    assert val.get_json()["status"] == "validated"

    got = client.get(f"/api/phase2/formalisation-ex-ante/{sid}", headers=h_creator)
    assert got.get_json()["status"] == "validated"

    rej = client.post(
        f"/api/phase2/formalisation-ex-ante/{sid}/decision",
        json={"status": "rejected"},
        headers=h_validator,
    )
    assert rej.status_code == 200
    assert rej.get_json()["status"] == "rejected"


def test_update_empty_to_complete(client, app):
    headers, user = login(client, "creator_finance")
    pid = _ensure_politique(client, headers)

    with app.app_context():
        sub = FormalisationSubmission(
            politique_publique_id=pid,
            user_id=user["id"],
            department_id=user["department_id"],
            status="in_review",
            payload=merge_body({"contenu": empty_formalisation_contenu()}),
        )
        db.session.add(sub)
        db.session.commit()
        sid = sub.id

    patch = {"politiquePubliqueId": pid, "contenu": _sample_contenu()}
    r = client.patch(f"/api/phase2/formalisation-ex-ante/{sid}", json=patch, headers=headers)
    assert r.status_code == 200
    updated = sanitize_contenu(r.get_json()["payload"]["contenu"])
    assert contenu_is_complete(updated)
    assert updated["coutsBeneficesOuiNon"] == "Oui"
