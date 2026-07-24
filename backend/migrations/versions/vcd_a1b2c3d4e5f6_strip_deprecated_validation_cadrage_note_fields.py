"""Retire interactions et cadre temporel des lignes notesCadrage (validation_cadrage.payload).

Revision ID: vcd_a1b2c3d4e5f6
Revises: p1f8a2c9d0e1
Create Date: 2026-05-15

"""

from alembic import op
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

revision = "vcd_a1b2c3d4e5f6"
down_revision = "p1f8a2c9d0e1"
branch_labels = None
depends_on = None

DEPRECATED_NOTE_KEYS = frozenset(
    {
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
    }
)


def _strip_note_row(row):
    if not isinstance(row, dict):
        return row
    return {k: v for k, v in row.items() if k not in DEPRECATED_NOTE_KEYS}


def upgrade():
    bind = op.get_bind()
    session = Session(bind=bind)

    from app.models.entities import ValidationCadrageSubmission

    for sub in session.query(ValidationCadrageSubmission).all():
        p = sub.payload
        if not isinstance(p, dict):
            continue
        changed = False
        new_p = dict(p)

        notes = new_p.get("notesCadrage")
        if isinstance(notes, list):
            stripped = [_strip_note_row(n) for n in notes]
            if stripped != notes:
                new_p["notesCadrage"] = stripped
                changed = True

        nc = new_p.get("noteCadrage")
        if isinstance(nc, dict):
            stripped_nc = _strip_note_row(nc)
            if stripped_nc != nc:
                new_p["noteCadrage"] = stripped_nc
                changed = True

        if changed:
            sub.payload = new_p
            flag_modified(sub, "payload")

    session.commit()


def downgrade():
    """Données supprimées volontairement — pas de restauration automatique."""
    pass
