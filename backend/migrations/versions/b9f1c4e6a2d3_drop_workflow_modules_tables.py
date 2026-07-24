"""Drop checklist / indicators / politique_publique / validation_events tables.

Removes the legacy workflow modules (questionnaire / indicators / public-policy
fiches) from the database. The application no longer exposes those features.

Revision ID: b9f1c4e6a2d3
Revises: 8189410a1bfa
Create Date: 2026-05-07
"""

from alembic import op


revision = "b9f1c4e6a2d3"
down_revision = "8189410a1bfa"
branch_labels = None
depends_on = None


# Tables removed in this migration. Order matters because of foreign keys:
# checklist_answers references checklist_questions.
_TABLES_TO_DROP = [
    "validation_events",
    "checklist_answers",
    "checklist_questions",
    "indicators",
    "politique_publique",
]


def upgrade() -> None:
    # Clean orphan notifications rows that reference the removed entity types,
    # so the data stays consistent with the new model surface.
    op.execute(
        "DELETE FROM notifications "
        "WHERE entity_type IN ('checklist_answer', 'indicator', 'politique_publique')"
    )

    for table in _TABLES_TO_DROP:
        op.execute(f"DROP TABLE IF EXISTS `{table}`")


def downgrade() -> None:
    # The removed modules are gone for good. Re-creating empty tables would
    # not restore any data and would mismatch the application code, so the
    # downgrade is intentionally a no-op.
    pass
