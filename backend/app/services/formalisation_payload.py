"""Payload / historique — formalisation ex ante (Phase 2)."""

from __future__ import annotations

from copy import deepcopy
from uuid import uuid4

from app.services.evaluation_note_payload import _history_value_str

FORMALISATION_CREATED_SUMMARY = "Formalisation créée et soumise pour revue."

FORMALISATION_QUESTION_IDS = (
    "optionsIdentifiees",
    "methodesExAnte",
    "coutsBenefices",
    "interactionsPolitiques",
    "risquesLimitations",
    "implicationsFinancieres",
)

FORMALISATION_QUESTION_LABELS = {
    "optionsIdentifiees": "Q1 — Options pertinentes (innovantes / rupture)",
    "methodesExAnte": "Q2 — Méthodes d'évaluation ex ante",
    "coutsBenefices": "Q3 — Coûts et bénéfices décrits / quantifiés",
    "interactionsPolitiques": "Q4 — Interactions avec autres politiques",
    "risquesLimitations": "Q5 — Risques et limitations de l'option",
    "implicationsFinancieres": "Q6 — Implications financières",
}


def _contenu_keys() -> frozenset[str]:
    keys = []
    for qid in FORMALISATION_QUESTION_IDS:
        keys.append(f"{qid}OuiNon")
        keys.append(f"{qid}Commentaires")
    return frozenset(keys)


FORMALISATION_CONTENU_KEYS = _contenu_keys()


def empty_formalisation_contenu() -> dict:
    out = {}
    for qid in FORMALISATION_QUESTION_IDS:
        out[f"{qid}OuiNon"] = ""
        out[f"{qid}Commentaires"] = ""
    return out


def empty_formalisation_payload() -> dict:
    return {"contenu": empty_formalisation_contenu(), "history": []}


def sanitize_contenu(block: dict) -> dict:
    base = empty_formalisation_contenu()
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
    for k in sorted(FORMALISATION_CONTENU_KEYS):
        before = old_n.get(k, "")
        after = new_n.get(k, "")
        if before != after:
            label = k
            for qid in FORMALISATION_QUESTION_IDS:
                if k.startswith(qid):
                    suffix = " (Oui/Non)" if k.endswith("OuiNon") else " (Commentaires)"
                    label = FORMALISATION_QUESTION_LABELS.get(qid, qid) + suffix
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
    out = empty_formalisation_payload()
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
    """Ajoute l'événement « création » en tête si absent (aligné évaluation / interdépendances)."""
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
            "summary": FORMALISATION_CREATED_SUMMARY,
        },
    )


def copy_payload(raw) -> dict:
    """Accepte un dict payload ou une soumission ORM (`submission.payload`)."""
    if raw is not None and not isinstance(raw, dict) and hasattr(raw, "payload"):
        raw = getattr(raw, "payload", None)
    if isinstance(raw, dict):
        out = deepcopy(raw)
        if not isinstance(out.get("history"), list):
            out["history"] = []
        if not isinstance(out.get("contenu"), dict):
            out["contenu"] = empty_formalisation_contenu()
        return out
    return empty_formalisation_payload()


def contenu_has_any_value(block: dict) -> bool:
    return any(str(v).strip() for v in normalize_contenu(block).values())


def contenu_is_complete(block: dict) -> bool:
    """Chaque question doit avoir Oui ou Non renseigné."""
    picked = normalize_contenu(block)
    for qid in FORMALISATION_QUESTION_IDS:
        v = str(picked.get(f"{qid}OuiNon", "")).strip()
        if v not in ("Oui", "Non"):
            return False
    return True
