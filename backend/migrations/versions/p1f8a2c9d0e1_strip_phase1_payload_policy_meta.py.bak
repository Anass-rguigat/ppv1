"""Retire policyMeta des payloads JSON des soumissions Phase 1 (source de vérité = politique_publique_id).

Revision ID: p1f8a2c9d0e1
Revises: pp_a1b2c3d4e5f6
Create Date: 2026-05-15

"""

from alembic import op
from sqlalchemy.orm import Session
from sqlalchemy.orm.attributes import flag_modified

revision = "p1f8a2c9d0e1"
down_revision = "pp_a1b2c3d4e5f6"
branch_labels = None
depends_on = None


def upgrade():
    bind = op.get_bind()
    session = Session(bind=bind)

    from app.models.entities import (
        InterdependanceSubmission,
        PartiePrenanteSubmission,
        ProblematiqueSubmission,
        RisqueSubmission,
        ValidationCadrageSubmission,
    )

    for Model in (
        InterdependanceSubmission,
        PartiePrenanteSubmission,
        RisqueSubmission,
        ValidationCadrageSubmission,
        ProblematiqueSubmission,
    ):
        for row in session.query(Model).all():
            p = row.payload
            if not isinstance(p, dict) or "policyMeta" not in p:
                continue
            row.payload = {k: v for k, v in p.items() if k != "policyMeta"}
            flag_modified(row, "payload")

    session.commit()


def downgrade():
    """Donnée supprimée volontairement — pas de restauration automatique."""
    pass
