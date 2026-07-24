"""Persistance fiable du JSON payload (historique) — même flux que interdépendances."""

from __future__ import annotations

from copy import deepcopy

from sqlalchemy import update
from sqlalchemy.orm.attributes import flag_modified

from app.extensions import db


def persist_submission_payload(sub, payload: dict) -> None:
    """
    Écrit le payload en session ORM + UPDATE SQL explicite (MySQL JSON).
    Garantit l'enregistrement de l'historique (validation, rejet, suppression, etc.).
    """
    if not isinstance(payload.get("history"), list):
        payload["history"] = []
    payload_copy = deepcopy(payload)
    Model = type(sub)
    pk = sub.id
    sub.payload = payload_copy
    flag_modified(sub, "payload")
    db.session.flush()
    db.session.execute(
        update(Model).where(Model.id == pk).values(payload=payload_copy)
    )
    db.session.flush()
