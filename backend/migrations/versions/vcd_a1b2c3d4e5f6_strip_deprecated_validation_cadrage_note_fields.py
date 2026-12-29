
"""Retire interactions et cadre temporel des lignes notesCadrage.

Revision ID: vcd_a1b2c3d4e5f6
Revises: p1f8a2c9d0e1
Create Date: 2026-05-15
"""

from alembic import op
from sqlalchemy import MetaData, Table, select, update
import json

revision = "vcd_a1b2c3d4e5f6"
down_revision = "p1f8a2c9d0e1"
branch_labels = None
depends_on = None


DEPRECATED_NOTE_KEYS = frozenset({
    "interdependances",
    "interdependancesLesquelles",
    "synergies",
    "synergiesLesquelles",
    "chevauchement",
    "chevauchementLesquelles",
    "compromis",
    "compromisCommentaires",
    "dateFinalisation",
    "echeances",
})


def _strip_note_row(row):
    if not isinstance(row, dict):
        return row

    return {
        k: v
        for k, v in row.items()
        if k not in DEPRECATED_NOTE_KEYS
    }


def upgrade():
    bind = op.get_bind()

    table = Table(
        "validation_cadrage",
        MetaData(),
        autoload_with=bind,
    )

    if "payload" not in table.c or "id" not in table.c:
        return

    rows = bind.execute(
        select(table.c.id, table.c.payload)
    ).mappings().all()

    for row in rows:
        payload = row["payload"]

        if isinstance(payload, str):
            try:
                payload = json.loads(payload)
            except (ValueError, TypeError):
                continue

        if not isinstance(payload, dict):
            continue

        new_payload = dict(payload)

        notes = new_payload.get("notesCadrage")

        if isinstance(notes, list):
            new_payload["notesCadrage"] = [
                _strip_note_row(n) for n in notes
            ]

        nc = new_payload.get("noteCadrage")

        if isinstance(nc, dict):
            new_payload["noteCadrage"] = _strip_note_row(nc)

        if new_payload != payload:
            bind.execute(
                update(table)
                .where(table.c.id == row["id"])
                .values(payload=new_payload)
            )


def downgrade():
    """Données supprimées volontairement — pas de restauration automatique."""
    pass

