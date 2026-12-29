
"""Retire policyMeta des payloads JSON des soumissions Phase 1.

Revision ID: p1f8a2c9d0e1
Revises: pp_a1b2c3d4e5f6
Create Date: 2026-05-15
"""

from alembic import op
from sqlalchemy import MetaData, Table, select, update
import json

revision = "p1f8a2c9d0e1"
down_revision = "pp_a1b2c3d4e5f6"
branch_labels = None
depends_on = None


def upgrade():
    bind = op.get_bind()

    from app.models.entities import (
        InterdependanceSubmission,
        PartiePrenanteSubmission,
        ProblematiqueSubmission,
        RisqueSubmission,
        ValidationCadrageSubmission,
    )

    models = (
        InterdependanceSubmission,
        PartiePrenanteSubmission,
        RisqueSubmission,
        ValidationCadrageSubmission,
        ProblematiqueSubmission,
    )

    for Model in models:
        # Reflect only the actual database schema.
        table = Table(
            Model.__tablename__,
            MetaData(),
            autoload_with=bind,
        )

        if "payload" not in table.c or "id" not in table.c:
            continue

        # Read only the two columns needed by this migration.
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

            if "policyMeta" not in payload:
                continue

            cleaned_payload = {
                key: value
                for key, value in payload.items()
                if key != "policyMeta"
            }

            bind.execute(
                update(table)
                .where(table.c.id == row["id"])
                .values(payload=cleaned_payload)
            )


def downgrade():
    """Donnée supprimée volontairement — pas de restauration automatique."""
    pass

