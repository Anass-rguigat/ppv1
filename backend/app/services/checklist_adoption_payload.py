"""Payload / historique — checklist adoption (Phase 3)."""

from __future__ import annotations

from copy import deepcopy
from uuid import uuid4

from app.services.evaluation_note_payload import _history_value_str

CHECKLIST_CREATED_SUMMARY = "Checklist créée et soumise pour revue."

CHECKLIST_QUESTION_IDS = (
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
)

VALID_REPONSES = frozenset({"Oui", "Non", "Partiellement"})


def _contenu_keys() -> frozenset[str]:
    keys = []
    for qid in CHECKLIST_QUESTION_IDS:
        keys.append(f"{qid}Reponse")
        keys.append(f"{qid}Commentaires")
    return frozenset(keys)


CHECKLIST_CONTENU_KEYS = _contenu_keys()


def empty_checklist_adoption_contenu() -> dict:
    out = {}
    for qid in CHECKLIST_QUESTION_IDS:
        out[f"{qid}Reponse"] = ""
        out[f"{qid}Commentaires"] = ""
    return out


def empty_checklist_adoption_payload() -> dict:
    return {"contenu": empty_checklist_adoption_contenu(), "history": []}


def sanitize_contenu(block: dict) -> dict:
    base = empty_checklist_adoption_contenu()
    block = dict(block) if isinstance(block, dict) else {}
    for k in base:
        v = block.get(k, "")
        base[k] = "" if v is None else str(v).strip() if isinstance(v, str) else str(v).strip()
    return base


def normalize_contenu(block: dict) -> dict:
    return sanitize_contenu(block if isinstance(block, dict) else {})


def diff_contenu(old_blk: dict, new_blk: dict, limit: int = 80) -> list[dict]:
    old_n = normalize_contenu(old_blk)
    new_n = normalize_contenu(new_blk)
    changes = []
    for k in sorted(CHECKLIST_CONTENU_KEYS):
        before = old_n.get(k, "")
        after = new_n.get(k, "")
        if before != after:
            label = k
            for qid in CHECKLIST_QUESTION_IDS:
                if k.startswith(qid):
                    suffix = " (réponse)" if k.endswith("Reponse") else " (commentaires)"
                    label = qid + suffix
                    break
            changes.append(
                {
                    "field": label,
                    "before": _history_value_str(before),
                    "after": _history_value_str(after),
                }
            )
        if len(changes) >= limit:
            break
    return changes


def merge_body(body: dict) -> dict:
    out = empty_checklist_adoption_payload()
    cont = body.get("contenu")
    if isinstance(cont, dict):
        out["contenu"] = sanitize_contenu(cont)
    return out


def has_created_history_entry(payload: dict) -> bool:
    hist = payload.get("history") if isinstance(payload, dict) else None
    if not isinstance(hist, list):
        return False
    return any(isinstance(e, dict) and e.get("action") == "created" for e in hist)


def ensure_created_history(payload: dict, user, sub=None) -> None:
    if not isinstance(payload, dict) or has_created_history_entry(payload):
        return
    hist = payload.get("history")
    if not isinstance(hist, list):
        hist = []
        payload["history"] = hist
    from app.routes.phase1_cadrage import _now

    dept_name = user.department.name if getattr(user, "department", None) else "—"
    created_at = getattr(sub, "created_at", None) if sub is not None else None
    if created_at:
        ts = created_at.strftime("%d/%m/%Y, %H:%M")
    else:
        ts = _now().strftime("%d/%m/%Y, %H:%M")
    hist.insert(
        0,
        {
            "id": f"H-{uuid4().hex[:10]}",
            "action": "created",
            "actor": user.full_name or user.username,
            "actorDept": dept_name,
            "timestamp": ts,
            "summary": CHECKLIST_CREATED_SUMMARY,
        },
    )


def copy_payload(raw) -> dict:
    if raw is not None and not isinstance(raw, dict) and hasattr(raw, "payload"):
        raw = getattr(raw, "payload", None)
    if isinstance(raw, dict):
        out = deepcopy(raw)
        if not isinstance(out.get("history"), list):
            out["history"] = []
        if not isinstance(out.get("contenu"), dict):
            out["contenu"] = empty_checklist_adoption_contenu()
        return out
    return empty_checklist_adoption_payload()


def contenu_is_complete(block: dict) -> bool:
    picked = normalize_contenu(block)
    for qid in CHECKLIST_QUESTION_IDS:
        v = str(picked.get(f"{qid}Reponse", "")).strip()
        if v not in VALID_REPONSES:
            return False
    return True
