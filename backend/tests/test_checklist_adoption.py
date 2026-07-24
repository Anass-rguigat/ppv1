"""Tests API checklist adoption — persistance du questionnaire Phase 3."""

from app.models import ChecklistAdoptionSubmission
from app.extensions import db
from app.services.checklist_adoption_payload import (
    contenu_is_complete,
    empty_checklist_adoption_contenu,
    sanitize_contenu,
)
from tests.conftest import login


def _sample_contenu():
    c = empty_checklist_adoption_contenu()
    for qid in (
        "principe1_q1",
        "principe1_q2",
        "principe2_q1",
        "principe2_q2",
        "principe2_q3",
        "principe2_q4",
        "principe3_q1",
        "principe3_q2",
        "principe4_q1",
        "principe4_q2",
        "principe4_q3",
        "principe5_q1",
        "principe5_q2",
    ):
        c[f"{qid}Reponse"] = "Oui"
        c[f"{qid}Commentaires"] = f"Commentaire {qid}"
    return c


def _ensure_politique(client, headers):
    r = client.post(
        "/api/phase1/politiques-publiques/ensure",
        json={
            "policyMeta": {
                "intitulePolitique": "Politique test checklist",
                "domainePolitique": "Social",
            }
        },
        headers=headers,
    )
    assert r.status_code in (200, 201)
    return r.get_json()["id"]


def test_contenu_is_complete_rejects_empty():
    assert contenu_is_complete(empty_checklist_adoption_contenu()) is False
    assert contenu_is_complete(_sample_contenu()) is True


def test_create_and_get_persists_contenu(client, app):
    headers, _user = login(client, "creator_finance")
    pid = _ensure_politique(client, headers)
    contenu = _sample_contenu()
    r = client.post(
        "/api/phase3/checklist-adoption",
        json={"politiquePubliqueId": pid, "contenu": contenu},
        headers=headers,
    )
    assert r.status_code == 201
    data = r.get_json()
    assert data["publicId"].startswith("CHK-")
    stored = sanitize_contenu(data["payload"]["contenu"])
    assert stored["principe1_q1Reponse"] == "Oui"
    assert contenu_is_complete(stored)

    sid = data["id"]
    with app.app_context():
        row = db.session.get(ChecklistAdoptionSubmission, sid)
        assert contenu_is_complete(sanitize_contenu((row.payload or {}).get("contenu")))
