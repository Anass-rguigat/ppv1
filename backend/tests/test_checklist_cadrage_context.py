"""Contexte cadrage — expose la dernière checklist adoption par politique."""

from app.services.checklist_adoption_payload import empty_checklist_adoption_contenu
from tests.conftest import login
from tests.test_checklist_adoption import _ensure_politique, _sample_contenu


def test_cadrage_context_includes_checklist_adoption(client):
    headers, _user = login(client, "creator_finance")
    pid = _ensure_politique(client, headers)

    r = client.post(
        "/api/phase3/checklist-adoption",
        json={"politiquePubliqueId": pid, "contenu": _sample_contenu()},
        headers=headers,
    )
    assert r.status_code == 201
    sub_id = r.get_json()["id"]

    ctx = client.get(f"/api/phase1/politiques-publiques/{pid}/cadrage-context", headers=headers)
    assert ctx.status_code == 200
    data = ctx.get_json()
    chk = data["submissions"]["checklistAdoption"]
    assert chk is not None
    assert chk["id"] == sub_id
    assert chk["publicId"] == f"CHK-{sub_id}"
    assert chk["payload"]["contenu"]["principe1_q1Reponse"] == "Oui"
